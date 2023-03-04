import execa from "execa";

export class DockerClient {
  public async getContainerByName(
    name: string,
  ): Promise<DockerContainer | undefined> {
    const { stdout, stderr } = await execa(
      `docker`,
      [`inspect`, `--format="{{.ID}}"`, name],
      {
        cwd: process.cwd(),
        env: {
          ...process.env,
        },
      },
    );

    const matches = stdout.match(/"(.*)"/);
    if (matches) {
      return new DockerContainer({ id: matches[1], name });
    }
    return undefined;
  }
}

export interface DockerContainerOptions {
  id: string;
  name: string;
}

export interface DockerContainerRunBashResponse {
  stdout: string;
  stderr: string;
  env: Record<string, any>;
}

const BASH_INITIAL_VARS_SECTION_NAME = "INITIAL_VARS";
const BASH_FINAL_VARS_SECTION_NAME = "FINAL_VARS";
const BASH_PROGRAM_LOGS_SECTION_NAME = "PROGRAM_LOGS";

export class DockerContainer {
  public readonly id: string;
  public readonly name: string;

  constructor(options: DockerContainerOptions) {
    this.id = options.id;
    this.name = options.name;
  }

  public async runBashRaw(
    bash: string,
    env: Record<string, any> = {},
  ): Promise<execa.ExecaChildProcess> {
    return execa(`docker`, [`exec`, this.id, `/bin/bash`, `-c`, bash], {
      cwd: process.cwd(),
      env: {
        ...env,
        ...process.env,
      },
    });
  }

  public async runBash(
    bash: string,
    env: Record<string, any> = {},
  ): Promise<DockerContainerRunBashResponse> {
    const normalizedBashScript = this.formatBashScript(bash);
    const { stdout, stderr } = await this.runBashRaw(normalizedBashScript, env);
    const bashEnv = this.extractBashExportedVars(stdout);

    const normalizedStdout = this.extractSectionFromStdout(
      stdout,
      BASH_PROGRAM_LOGS_SECTION_NAME,
    );
    const normalizedStderr = stderr;

    return {
      stderr: normalizedStdout,
      stdout: normalizedStderr,
      env: { ...env, ...bashEnv },
    };
  }

  private extractBashExportedVars(
    stdout: string,
  ): Record<string, string | undefined> {
    const rawInitialVars = this.extractSectionFromStdout(
      stdout,
      BASH_INITIAL_VARS_SECTION_NAME,
    );
    const rawFinalVars = this.extractSectionFromStdout(
      stdout,
      BASH_FINAL_VARS_SECTION_NAME,
    );
    const [initialVars, finalVars] = [rawInitialVars, rawFinalVars].map(
      (text) => {
        const lines = text.split("\n");
        const vars: Record<string, string | undefined> = {};

        for (const line of lines) {
          const varName = line.split("=")[0]?.trim();
          if (varName != null && varName.length > 0) {
            const varValue = /=.*/s.exec(line)?.[0]?.slice(1);
            vars[varName] = varValue;
          }
        }

        return vars;
      },
    );
    const vars: Record<string, string | undefined> = {};
    for (const finalVarKey in finalVars) {
      const normalizedKey = finalVarKey.trim();
      if (normalizedKey.startsWith("__") || normalizedKey.startsWith("BASH")) {
        continue;
      }
      const finalVarValue = finalVars[finalVarKey];
      const initialVarValue = initialVars[finalVarKey];
      if (initialVarValue == null || initialVarValue !== finalVarValue) {
        vars[finalVarKey] = finalVarValue;
      }
    }
    return vars;
  }

  private formatBashScript(bash: string): string {
    return `
function _internal_dump_vars {
  local VARNAME
  compgen -v | while read -r VARNAME; do
    if [[ $VARNAME != __* ]] && [[ $VARNAME != BASH* ]]; then
      printf "$VARNAME=%q\\n" "\${!VARNAME}"
    fi
  done
}

echo ${this.formatSectionHeader(BASH_INITIAL_VARS_SECTION_NAME, true)}
_internal_dump_vars
echo ${this.formatSectionHeader(BASH_INITIAL_VARS_SECTION_NAME, false)}

echo "${this.formatSectionHeader(BASH_PROGRAM_LOGS_SECTION_NAME, true)}"
${bash.trim()}
echo "${this.formatSectionHeader(BASH_PROGRAM_LOGS_SECTION_NAME, false)}"

echo ${this.formatSectionHeader(BASH_FINAL_VARS_SECTION_NAME, true)}
_internal_dump_vars
echo ${this.formatSectionHeader(BASH_FINAL_VARS_SECTION_NAME, false)}
    `;
  }

  private formatSectionHeader(sectionName: string, start: boolean): string {
    return `__INTERNAL_${sectionName}_${start ? "START" : "END"}__`;
  }

  private extractSectionFromStdout(
    stdout: string,
    sectionName: string,
  ): string {
    let text = "";

    const startSection = this.formatSectionHeader(sectionName, true);
    const endSection = this.formatSectionHeader(sectionName, false);

    const pattern = `${startSection}(.*)${endSection}`;
    const regexp = new RegExp(pattern, "gis");

    let match: RegExpExecArray | null;

    while ((match = regexp.exec(stdout))) {
      let matchText = match[0];
      matchText = matchText.replace(startSection, "");
      matchText = matchText.replace(endSection, "");
      matchText = matchText.replace(/^\s+|\s+$/g, "");
      text += matchText;
    }

    return text;
  }
}
