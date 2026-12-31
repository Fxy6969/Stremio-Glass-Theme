/** Scoped API that Stremio Enhanced puts in front of every plugin's code. */
interface PluginSettingOption {
    key: string;
    type: "input" | "toggle" | "select";
    label: string;
    description?: string;
    defaultValue?: unknown;
    options?: { label: string; value: unknown }[];
}

declare const StremioEnhancedAPI: {
    logger: {
        info(message: string): void;
        warn(message: string): void;
        error(message: string): void;
    };
    registerSettings(schema: PluginSettingOption[]): Promise<unknown>;
    getSetting(key: string): Promise<any>;
    saveSetting(key: string, value: unknown): Promise<unknown>;
    onSettingsSaved(callback: (settings: Record<string, any>) => void): void;
};

/** CSS imported into a plugin is bundled as a string (esbuild text loader). */
declare module "*.css" {
    const css: string;
    export default css;
}
