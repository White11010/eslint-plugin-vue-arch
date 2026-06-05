import type { TSESTree } from "@typescript-eslint/utils";

const WATCH_CALLEE_NAMES = new Set(["watch", "watchEffect"]);

export function getCallCalleeName(
  callee: TSESTree.Expression | TSESTree.PrivateIdentifier,
): string | null {
  if (callee.type === "Identifier") {
    return callee.name;
  }

  if (
    callee.type === "MemberExpression" &&
    !callee.computed &&
    callee.property.type === "Identifier"
  ) {
    return callee.property.name;
  }

  return null;
}

export function isWatchLikeCall(
  node: TSESTree.CallExpression,
): boolean {
  const calleeName = getCallCalleeName(node.callee);
  return calleeName !== null && WATCH_CALLEE_NAMES.has(calleeName);
}

export function isDefinePropsCall(node: TSESTree.Node): node is TSESTree.CallExpression {
  return (
    node.type === "CallExpression" &&
    node.callee.type === "Identifier" &&
    node.callee.name === "defineProps"
  );
}

export function unwrapExpression(node: TSESTree.Expression): TSESTree.Expression {
  switch (node.type) {
    case "TSAsExpression":
    case "TSTypeAssertion":
    case "TSNonNullExpression":
    case "TSInstantiationExpression":
      return unwrapExpression(node.expression);
    default:
      return node;
  }
}

/**
 * Returns the single expression a getter function resolves to, if it is a
 * trivial getter such as `() => props` or `() => { return props }`.
 * Returns null when the function has no body expression or has multiple
 * statements (in which case it is not a plain "return the whole value" getter).
 */
export function getGetterReturnExpression(
  node: TSESTree.Expression,
): TSESTree.Expression | null {
  if (
    node.type !== "ArrowFunctionExpression" &&
    node.type !== "FunctionExpression"
  ) {
    return null;
  }

  if (node.params.length > 0) {
    return null;
  }

  if (node.body.type !== "BlockStatement") {
    return node.body;
  }

  if (node.body.body.length !== 1) {
    return null;
  }

  const [statement] = node.body.body;

  if (
    statement === undefined ||
    statement.type !== "ReturnStatement" ||
    statement.argument === null
  ) {
    return null;
  }

  return statement.argument;
}
