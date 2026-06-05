import { ASTUtils } from "@typescript-eslint/utils";
import type { TSESLint } from "@typescript-eslint/utils";
import type { TSESTree } from "@typescript-eslint/utils";

import { isDefinePropsCall } from "./watch-helpers.js";

export function isEntirePropsIdentifier(
  identifier: TSESTree.Identifier,
  context: Readonly<TSESLint.RuleContext<string, readonly unknown[]>>,
): boolean {
  if (identifier.name === "props") {
    return true;
  }

  const scope = ASTUtils.getInnermostScope(
    context.sourceCode.getScope(identifier),
    identifier,
  );
  const variable = ASTUtils.findVariable(scope, identifier);

  if (!variable) {
    return false;
  }

  return variable.defs.some((definition) => {
    if (definition.type !== "Variable") {
      return false;
    }

    const init = definition.node.init;
    return init !== null && init !== undefined && isDefinePropsCall(init);
  });
}
