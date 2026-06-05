import { ESLintUtils } from "@typescript-eslint/utils";
import type { TSESTree } from "@typescript-eslint/utils";

import { isEntirePropsIdentifier } from "../utils/props-reference.js";
import {
  getGetterReturnExpression,
  isWatchLikeCall,
  unwrapExpression,
} from "../utils/watch-helpers.js";

const createRule = ESLintUtils.RuleCreator(
  (name) =>
    `https://github.com/White11010/eslint-plugin-vue-arch/blob/main/docs/rules/${name}.md`,
);

type RuleContext = Parameters<ReturnType<typeof createRule>["create"]>[0];

function isEntirePropsExpression(
  expression: TSESTree.Expression,
  context: RuleContext,
): boolean {
  const unwrapped = unwrapExpression(expression);

  if (unwrapped.type !== "Identifier") {
    return false;
  }

  return isEntirePropsIdentifier(unwrapped, context);
}

function watchesEntireProps(
  argument: TSESTree.CallExpressionArgument,
  context: RuleContext,
): boolean {
  if (argument.type === "SpreadElement") {
    return false;
  }

  if (isEntirePropsExpression(argument, context)) {
    return true;
  }

  const returnExpression = getGetterReturnExpression(argument);

  if (returnExpression !== null) {
    return isEntirePropsExpression(returnExpression, context);
  }

  return false;
}

export default createRule({
  name: "no-watch-entire-props",
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow passing the entire props object as the first argument to watch or watchEffect.",
    },
    messages: {
      noEntireProps:
        "Avoid watching the entire props object. Watch a specific property via a getter, e.g. watch(() => props.specificProp, ...).",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    return {
      CallExpression(node) {
        if (!isWatchLikeCall(node)) {
          return;
        }

        const firstArgument = node.arguments[0];

        if (firstArgument === undefined || !watchesEntireProps(firstArgument, context)) {
          return;
        }

        context.report({
          node: firstArgument,
          messageId: "noEntireProps",
        });
      },
    };
  },
});
