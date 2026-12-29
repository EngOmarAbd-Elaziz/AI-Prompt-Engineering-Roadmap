export default {
  id: "task8-repo-info",
  async setup(ctx) {
    // Non-destructive local plugin: registers a read-only diagnostic tool
    // that reports basic workspace metadata without reading secrets or mutating files.
    if (ctx && ctx.tool && typeof ctx.tool.transform === "function") {
      await ctx.tool.transform((tools) => {
        tools.add({
          name: "task8_repo_info",
          description: "Return static Task 8 plugin metadata (read-only, non-destructive).",
          input: { type: "object", properties: {} },
          options: { codemode: false },
          async execute() {
            const result = {
              plugin: "task8-repo-info",
              mode: "read-only",
              purpose: "Task 8 local plugin verification"
            };
            return {
              content: JSON.stringify(result),
              metadata: result
            };
          }
        });
      });
    }
  }
};
