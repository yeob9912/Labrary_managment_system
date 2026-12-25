import { mock } from "node:test";
import { registerHooks } from "node:module";

const REGISTRY_SYMBOL = Symbol.for("practice.test.mockModuleRegistry");
const HOOKS_SYMBOL = Symbol.for("practice.test.mockModuleHooksRegistered");

const ensureHooksRegistered = () => {
    if (globalThis[HOOKS_SYMBOL]) {
        return;
    }

    registerHooks({
        load(url, context, nextLoad) {
            const registry = globalThis[REGISTRY_SYMBOL];
            if (!registry?.has(url)) {
                return nextLoad(url, context);
            }

            const exportsObj = registry.get(url);
            const urlLiteral = JSON.stringify(url);
            const lines = [
                `const __mocks = globalThis[Symbol.for("practice.test.mockModuleRegistry")].get(${urlLiteral});`
            ];

            for (const key of Object.keys(exportsObj)) {
                if (key === "default") {
                    lines.push(`export default __mocks["default"];`);
                } else if (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key)) {
                    lines.push(`export const ${key} = __mocks[${JSON.stringify(key)}];`);
                }
            }

            return {
                format: "module",
                shortCircuit: true,
                source: lines.join("\n")
            };
        }
    });

    globalThis[HOOKS_SYMBOL] = true;
};

/**
 * Registers ESM module mocks using `mock.module` when enabled, or falls back
 * to `node:module` `registerHooks` so `node --test` works without experimental flags.
 */
export const mockModule = (specifier, baseUrl, options = {}) => {
    const resolvedUrl = specifier instanceof URL
        ? specifier.href
        : new URL(specifier, baseUrl).href;

    if (typeof mock.module === "function") {
        mock.module(resolvedUrl, options);
        return;
    }

    ensureHooksRegistered();
    const registry = (globalThis[REGISTRY_SYMBOL] ??= new Map());
    registry.set(resolvedUrl, options.exports ?? {});
};
