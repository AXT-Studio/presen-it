declare module "virtual:website/highlighted-code" {
    export interface CodeSnippet {
        readonly code: string;
        readonly html: string;
    }

    export const installCmd: CodeSnippet;
    export const devCmd: CodeSnippet;
    export const buildCmd: CodeSnippet;
    export const configSnippet: CodeSnippet;
    export const markdownSnippet: CodeSnippet;
    export const virtualSnippet: CodeSnippet;
    export const miniConfigSnippet: CodeSnippet;
    export const miniMarkdownSnippets: Readonly<
        Record<"light" | "dark", Readonly<Record<"30" | "150" | "210", string>>>
    >;
}
