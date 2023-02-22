import { VirtualMethod, VirtualModule } from "./module";

export const googleModule = new VirtualModule({
  name: "google",
  description: "Utilities for Google",
  methods: [
    new VirtualMethod({
      name: "search",
      description: "Searches Google for the given query",
      delegate: async (query: string): Promise<string> => {
        return "Xddd";
      },
    }),
  ],
});
