import {
  ImageFormat,
  PaintStyle,
  Skia,
  type SkCanvas,
  type SkParagraph,
  type SkTextStyle,
  type SkTypefaceFontProvider,
} from '@shopify/react-native-skia';

import type { StampLine, StampModel } from './stamp';

/** Family names the stamp fonts are registered under (see `useStampFonts`). */
export const STAMP_FONT_FAMILIES = {
  title: 'StampOutfitSemiBold',
  body: 'StampGeistRegular',
  label: 'StampGeistMedium',
  mono: 'StampGeistMono',
  symbols: 'StampSymbols',
} as const;

/** Stamp sizes are defined in design points for a 390pt-wide portrait frame and scaled to the photo. */
const DESIGN_WIDTH = 390;

const COLORS = {
  overlay: 'rgba(12, 14, 18, 0.9)',
  outline: 'rgba(66, 71, 80, 0.5)',
  onSurface: '#E2E2E8',
  onSurfaceVariant: '#C3C6D1',
  accent: '#FDBA45',
  shadow: 'rgba(0, 0, 0, 0.8)',
};

const PHOTO_CAMERA_GLYPH = '\ue412';

type LineStyle = { family: string; size: number; color: string };

const LINE_STYLES: Record<StampLine['variant'], LineStyle> = {
  title: {
    family: STAMP_FONT_FAMILIES.title,
    size: 14,
    color: COLORS.onSurface,
  },
  body: {
    family: STAMP_FONT_FAMILIES.body,
    size: 12,
    color: COLORS.onSurfaceVariant,
  },
  mono: { family: STAMP_FONT_FAMILIES.mono, size: 11, color: COLORS.onSurface },
  monoMuted: {
    family: STAMP_FONT_FAMILIES.mono,
    size: 11,
    color: COLORS.onSurfaceVariant,
  },
};

function textStyle(
  style: LineStyle,
  scale: number,
  extra: Partial<SkTextStyle> = {},
): SkTextStyle {
  return {
    color: Skia.Color(style.color),
    fontFamilies: [style.family],
    fontSize: style.size * scale,
    ...extra,
  };
}

function paragraph(
  fonts: SkTypefaceFontProvider,
  text: string,
  style: SkTextStyle,
  width: number,
): SkParagraph {
  const result = Skia.ParagraphBuilder.Make(
    { maxLines: 1, ellipsis: '…' },
    fonts,
  )
    .pushStyle(style)
    .addText(text)
    .pop()
    .build();
  result.layout(width);
  return result;
}

function fillPaint(color: string) {
  const paint = Skia.Paint();
  paint.setColor(Skia.Color(color));
  paint.setAntiAlias(true);
  return paint;
}

function strokePaint(color: string, width: number) {
  const paint = fillPaint(color);
  paint.setStyle(PaintStyle.Stroke);
  paint.setStrokeWidth(width);
  return paint;
}

function drawPanel(
  canvas: SkCanvas,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  scale: number,
) {
  const rrect = Skia.RRectXY(
    Skia.XYWHRect(x, y, width, height),
    radius,
    radius,
  );
  canvas.drawRRect(rrect, fillPaint(COLORS.overlay));
  canvas.drawRRect(rrect, strokePaint(COLORS.outline, Math.max(1, scale)));
}

/** Draws the "📷 Proof Pin" chip right-aligned, with its bottom edge at `bottom`. Returns its height. */
function drawWatermark(
  canvas: SkCanvas,
  fonts: SkTypefaceFontProvider,
  label: string,
  right: number,
  bottom: number,
  scale: number,
): number {
  const builder = Skia.ParagraphBuilder.Make({ maxLines: 1 }, fonts);
  builder
    .pushStyle({
      color: Skia.Color(COLORS.accent),
      fontFamilies: [STAMP_FONT_FAMILIES.symbols],
      fontSize: 12 * scale,
    })
    .addText(PHOTO_CAMERA_GLYPH)
    .pop()
    .pushStyle({
      color: Skia.Color(COLORS.onSurface),
      fontFamilies: [STAMP_FONT_FAMILIES.label],
      fontSize: 12 * scale,
      letterSpacing: 0.2 * scale,
    })
    // The gap is a space in the text font; the icon font's space is much wider.
    .addText(` ${label}`)
    .pop();
  const text = builder.build();
  text.layout(DESIGN_WIDTH * scale);
  const width = text.getLongestLine() + 18 * scale;
  const height = text.getHeight() + 10 * scale;
  const x = right - width;
  const y = bottom - height;
  drawPanel(canvas, x, y, width, height, 8 * scale, scale);
  text.paint(canvas, x + 9 * scale, y + 5 * scale);
  return height;
}

function drawStamp(
  canvas: SkCanvas,
  fonts: SkTypefaceFontProvider,
  model: StampModel,
  photoWidth: number,
  photoHeight: number,
) {
  if (model.lines.length === 0) {
    return;
  }
  // Scale from the short side so landscape photos don't get an oversized stamp.
  const scale = Math.min(photoWidth, photoHeight) / DESIGN_WIDTH;
  const margin = 12 * scale;
  const maxWidth = Math.min(photoWidth - margin * 2, 520 * scale);
  const left = margin;
  const bottom = photoHeight - margin;

  if (model.template === 'minimal') {
    const shadows = [
      {
        color: Skia.Color(COLORS.shadow),
        offset: { x: 0, y: scale },
        blurRadius: 3 * scale,
      },
    ];
    const lines = model.lines.map(line =>
      paragraph(
        fonts,
        line.text,
        textStyle({ ...LINE_STYLES.mono, size: 12 }, scale, { shadows }),
        maxWidth,
      ),
    );
    let y =
      bottom -
      lines.reduce((sum, p) => sum + p.getHeight(), 0) -
      2 * scale * (lines.length - 1);
    for (const line of lines) {
      line.paint(canvas, left, y);
      y += line.getHeight() + 2 * scale;
    }
    return;
  }

  const isCompact = model.template === 'compact';
  const padX = (isCompact ? 12 : 9) * scale;
  const padY = (isCompact ? 8 : 9) * scale;
  const gap = 2 * scale;
  const textWidth = maxWidth - padX * 2;
  const lines = model.lines.map(line =>
    paragraph(
      fonts,
      line.text,
      textStyle(LINE_STYLES[line.variant], scale),
      textWidth,
    ),
  );
  const textHeight =
    lines.reduce((sum, p) => sum + p.getHeight(), 0) + gap * (lines.length - 1);
  const panelHeight = textHeight + padY * 2;
  const panelWidth = isCompact
    ? Math.min(
        maxWidth,
        Math.max(...lines.map(p => p.getLongestLine())) + padX * 2,
      )
    : maxWidth;
  const panelTop = bottom - panelHeight;

  drawPanel(
    canvas,
    left,
    panelTop,
    panelWidth,
    panelHeight,
    isCompact ? panelHeight / 2 : 16 * scale,
    scale,
  );
  let y = panelTop + padY;
  for (const line of lines) {
    line.paint(canvas, left + padX, y);
    y += line.getHeight() + gap;
  }

  drawWatermark(
    canvas,
    fonts,
    model.watermark,
    left + panelWidth,
    panelTop - 4 * scale,
    scale,
  );
}

/**
 * Draws the stamp onto the photo at full resolution and returns the result
 * as a base64-encoded JPEG.
 */
export function burnStamp(
  encodedPhoto: Uint8Array,
  model: StampModel,
  fonts: SkTypefaceFontProvider,
  jpegQuality: number,
): string {
  const image = Skia.Image.MakeImageFromEncoded(
    Skia.Data.fromBytes(encodedPhoto),
  );
  if (!image) {
    throw new Error('Could not decode the captured photo');
  }
  const width = image.width();
  const height = image.height();
  const surface = Skia.Surface.Make(width, height);
  if (!surface) {
    throw new Error('Could not allocate an image surface');
  }
  const canvas = surface.getCanvas();
  canvas.drawImage(image, 0, 0);
  drawStamp(canvas, fonts, model, width, height);
  surface.flush();
  return surface
    .makeImageSnapshot()
    .encodeToBase64(ImageFormat.JPEG, jpegQuality);
}
