import { downloadUrlToPath } from "@common/node";
import wikijs, { Result } from "wikijs";

import {
  WikipediaModule as IWikipediaModule,
  WikipediaPage,
  WikipediaPageContentFormat,
} from "./declarations";
import { FileSystemModule } from "./fs_module";

export class WikipediaModule implements IWikipediaModule {
  private readonly client: ReturnType<typeof wikijs>;

  constructor() {
    this.client = wikijs();
  }

  public async search(query: string, maxItems = 1): Promise<string[]> {
    const titles: string[] = [];

    for await (const title of this.searchGenerator(query)) {
      titles.push(title);

      if (titles.length >= maxItems) {
        break;
      }
    }

    return titles;
  }

  private async *searchGenerator(query: string): AsyncGenerator<string> {
    let res = await this.client.search(query);

    while (true) {
      if (res.results.length === 0) {
        break;
      }

      for (const title of res.results) {
        yield title;
      }

      if (res?.next == null) {
        break;
      }

      res = await res.next();
    }
  }

  // public search(query: string): WikipediaSearchTitlesIterator {
  //   const client = this.client;

  //   let prevRes: Result | undefined = undefined;

  //   return {
  //     // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  //     [Symbol.asyncIterator]() {
  //       return {
  //         next(): Promise<IteratorResult<string[]>> {
  //           return new Promise<IteratorResult<string[]>>(
  //             // eslint-disable-next-line no-async-promise-executor
  //             async (resolve) => {
  //               let res: Result | undefined = prevRes;

  //               if (res == null || prevRes == null) {
  //                 res = await client.search(query);
  //               } else {
  //                 res = await prevRes.next();
  //               }

  //               prevRes = res;

  //               resolve({
  //                 value: res.results,
  //                 done: res.results.length === 0,
  //               });
  //             },
  //           );
  //         },
  //       };
  //     },
  //   } as any;
  // }

  public async searchByCategory(category: string): Promise<string[]> {
    try {
      const normalizedCategory = `Category:${category}`;
      const res = await this.client.pagesInCategory(normalizedCategory);

      return res.filter(
        (title) => !title.toLowerCase().startsWith("category:"),
      );
    } catch (error) {
      return [];
    }
  }

  public async page(
    title: string,
    contentFormat: WikipediaPageContentFormat = "markdown",
  ): Promise<WikipediaPage | undefined> {
    try {
      const page = await this.client.page(title);

      const content = await (contentFormat === "html"
        ? page.html()
        : page.rawContent());

      return {
        id: page.raw.pageid,
        title: page.raw.title,
        language:
          "pagelanguage" in page.raw
            ? (page.raw["pagelanguage"] as string)
            : "unknown",
        url: page.raw.fullurl,
        updatedAt: new Date(page.raw.touched),
        content,
      };
    } catch (error) {
      return undefined;
    }
  }
}
