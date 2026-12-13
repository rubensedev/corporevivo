/**
 * Token enforcement (ADR 0003): colours and spacing must come from the brand
 * tokens, never be written raw in site CSS. The copied tokens file
 * (src/styles/tokens.css) is the one place raw values are allowed.
 *
 * Type sizes are not restricted yet: the kit's tokens carry font families,
 * weights and tracking but no size scale. When the kit adds one, extend the
 * spacing rule to font-size.
 *
 * @type {import('stylelint').Config}
 */
const tokensFile = 'src/styles/tokens.css';

export default {
  rules: {
    // Colour properties must consume a token, or use a CSS-wide / non-colour
    // keyword (inherit, transparent, currentColor, none, …). Raw colours —
    // hex, rgb/hsl functions, named colours — stay rejected.
    'declaration-property-value-allowed-list': {
      '/^(background|background-color|color|accent-color|caret-color|outline-color|text-decoration-color|fill|stroke|border(-top|-right|-bottom|-left)?-color|box-shadow|text-shadow)$/':
        '/^(?:inherit|initial|unset|revert|revert-layer|currentColor|transparent|none)$|\\bvar\\(--/',
    },
    // Raw colour values are also banned inside custom property declarations,
    // so site CSS cannot smuggle colours around the rule above.
    'declaration-property-value-disallowed-list': {
      '/^--/': [
        '/#[0-9a-fA-F]{3,8}\\b/',
        '/\\brgba?\\(/',
        '/\\bhsla?\\(/',
        '/\\boklch\\(/',
      ],
      '/^(margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left)(-(top|right|bottom|left|inline|block|start|end))?$/':
        ['/\\b-?\\d*\\.?\\d+(px|rem|em|vh|vw|vmin|vmax|ch|ex)\\b/'],
    },
  },
  overrides: [
    {
      files: [tokensFile],
      rules: {
        'declaration-property-value-allowed-list': null,
        'declaration-property-value-disallowed-list': null,
      },
    },
  ],
};
