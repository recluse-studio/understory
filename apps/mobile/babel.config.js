// React Compiler skips components with interpolated tags. Lower English message
// templates before Expo's preset runs, keeping one frozen template object per site.
function lowerMessageTemplates({ types: t }) {
  return {
    visitor: {
      Program(program, state) {
        if (!state.file.code.includes("${")) return;
        program.traverse({
          TaggedTemplateExpression: {
            exit(path) {
              const { tag, quasi } = path.node;
              const name = t.isCallExpression(tag) ? tag.callee : tag;
              if (!t.isIdentifier(name) || !["gt", "msg", "part", "gtPart"].includes(name.name))
                return;
              if (!quasi.expressions.length) return;
              const strings = program.scope.generateUidIdentifier("message");
              const cooked = quasi.quasis.map(({ value }) =>
                value.cooked == null
                  ? t.unaryExpression("void", t.numericLiteral(0))
                  : t.stringLiteral(value.cooked),
              );
              const raw = quasi.quasis.map(({ value }) => t.stringLiteral(value.raw));
              program.scope.push({
                // Babel defaults to priority 2, which runs this call before Metro loads the helper.
                _blockHoist: 1,
                kind: "const",
                id: strings,
                init: t.callExpression(state.addHelper("taggedTemplateLiteral"), [
                  t.arrayExpression(cooked),
                  t.arrayExpression(raw),
                ]),
              });
              path.replaceWith(t.callExpression(tag, [t.cloneNode(strings), ...quasi.expressions]));
            },
          },
        });
      },
    },
  };
}

module.exports = function (api) {
  api.cache(true);
  return {
    plugins: [lowerMessageTemplates],
    presets: [["babel-preset-expo", { unstable_transformImportMeta: true }]],
  };
};
