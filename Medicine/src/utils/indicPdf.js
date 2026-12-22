/**
 * Canvas-based multi-page PDF renderer for Indic scripts (Kannada, Hindi, Malayalam).
 * jsPDF's default Helvetica font cannot render Indic Unicode glyphs, so this helper
 * renders native system fonts onto high-DPI canvases and embeds them in an A4 jsPDF.
 */

import { jsPDF } from 'jspdf'

const PAGE_W_MM = 210
const PAGE_H_MM = 297
const SCALE = 2
const PAGE_W_PX = 794 // A4 @ 96dpi
const PAGE_H_PX = 1123
const MARGIN_PX = 48
const CONTENT_W_PX = PAGE_W_PX - MARGIN_PX * 2
const BOTTOM_LIMIT_PX = PAGE_H_PX - 56

const FONT_STACK =
  '"Nirmala UI", "Noto Sans Kannada", "Noto Sans Devanagari", "Noto Sans Malayalam", "Segoe UI", system-ui, sans-serif'

function newPageCanvas() {
  const canvas = document.createElement('canvas')
  canvas.width = PAGE_W_PX * SCALE
  canvas.height = PAGE_H_PX * SCALE
  const ctx = canvas.getContext('2d')
  ctx.scale(SCALE, SCALE)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, PAGE_W_PX, PAGE_H_PX)
  return { canvas, ctx }
}

function wrapText(ctx, text, maxWidth) {
  const str = String(text ?? '')
  if (!str) return []
  const words = str.split(/\s+/)
  const lines = []
  let line = ''

  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null)
      return
    }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

export async function renderIndicPdf({
  appName,
  tagline,
  eyebrow,
  title,
  blocks,
  imageUrl,
  imageSectionTitle,
  disclaimerTitle,
  disclaimerText,
  footerLeft,
  footerCenter,
  formatPageFooter,
}) {
  const pages = []
  let current = newPageCanvas()
  pages.push(current)
  let y = MARGIN_PX

  function ensureSpace(height) {
    if (y + height > BOTTOM_LIMIT_PX) {
      current = newPageCanvas()
      pages.push(current)
      y = MARGIN_PX
    }
  }

  // Header banner
  {
    const { ctx } = current
    ctx.fillStyle = '#0f172a'
    roundRect(ctx, MARGIN_PX, y, CONTENT_W_PX, 78, 10)
    ctx.fill()

    ctx.fillStyle = '#34d399'
    ctx.font = `bold 19px ${FONT_STACK}`
    ctx.textAlign = 'left'
    ctx.fillText(appName, MARGIN_PX + 18, y + 32)

    ctx.fillStyle = '#cbd5e1'
    ctx.font = `12px ${FONT_STACK}`
    ctx.fillText(tagline, MARGIN_PX + 18, y + 54)

    ctx.fillStyle = '#ffffff'
    ctx.font = `bold 20px ${FONT_STACK}`
    ctx.textAlign = 'right'
    ctx.fillText(title, MARGIN_PX + CONTENT_W_PX - 18, y + 35)

    ctx.fillStyle = '#94a3b8'
    ctx.font = `12px ${FONT_STACK}`
    ctx.fillText(eyebrow, MARGIN_PX + CONTENT_W_PX - 18, y + 56)

    ctx.textAlign = 'left'
    y += 98
  }

  function drawSectionHeader(label) {
    ensureSpace(38)
    const { ctx } = current
    ctx.fillStyle = '#10b981'
    ctx.fillRect(MARGIN_PX, y + 2, 5, 18)

    ctx.fillStyle = '#0f172a'
    ctx.font = `bold 15px ${FONT_STACK}`
    ctx.fillText(label, MARGIN_PX + 13, y + 17)

    ctx.strokeStyle = '#e2e8f0'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(MARGIN_PX, y + 26)
    ctx.lineTo(MARGIN_PX + CONTENT_W_PX, y + 26)
    ctx.stroke()
    y += 38
  }

  function drawMetaRows(rows) {
    const valid = rows.filter(([, val]) => val != null && String(val).trim() !== '')
    for (const [label, val] of valid) {
      const { ctx } = current
      ctx.font = `bold 12px ${FONT_STACK}`
      const lLines = wrapText(ctx, label, 180)
      ctx.font = `13px ${FONT_STACK}`
      const vLines = wrapText(ctx, String(val), CONTENT_W_PX - 210)
      const h = Math.max(lLines.length, vLines.length) * 18 + 14

      ensureSpace(h + 6)
      const c = current.ctx
      c.fillStyle = '#f1f5f9'
      roundRect(c, MARGIN_PX, y, CONTENT_W_PX, h, 6)
      c.fill()

      c.fillStyle = '#64748b'
      c.font = `bold 12px ${FONT_STACK}`
      lLines.forEach((line, i) => c.fillText(line, MARGIN_PX + 12, y + 20 + i * 18))

      c.fillStyle = '#0f172a'
      c.font = `13px ${FONT_STACK}`
      vLines.forEach((line, i) => c.fillText(line, MARGIN_PX + 200, y + 20 + i * 18))
      y += h + 6
    }
    y += 8
  }

  function drawBullets(items) {
    for (const item of items) {
      if (item == null || String(item).trim() === '') continue
      const lines = wrapText(current.ctx, String(item), CONTENT_W_PX - 26)
      const h = lines.length * 19 + 4
      ensureSpace(h)
      const c = current.ctx
      c.fillStyle = '#059669'
      c.font = `bold 14px ${FONT_STACK}`
      c.fillText('•', MARGIN_PX + 6, y + 14)
      c.fillStyle = '#334155'
      c.font = `13.5px ${FONT_STACK}`
      lines.forEach((line, i) => c.fillText(line, MARGIN_PX + 20, y + 14 + i * 19))
      y += h
    }
    y += 8
  }

  function drawParagraph(text) {
    if (!text || !String(text).trim()) return
    const lines = wrapText(current.ctx, String(text), CONTENT_W_PX)
    ensureSpace(lines.length * 20 + 10)
    const c = current.ctx
    c.fillStyle = '#334155'
    c.font = `13.5px ${FONT_STACK}`
    lines.forEach((line, i) => c.fillText(line, MARGIN_PX, y + 14 + i * 20))
    y += lines.length * 20 + 12
  }

  function drawCard(cardTitle, rows) {
    const valid = rows.filter(([, val]) => val != null && String(val).trim() !== '')
    let totalH = 38
    const measured = valid.map(([label, val]) => {
      current.ctx.font = `13px ${FONT_STACK}`
      const vLines = wrapText(current.ctx, String(val), CONTENT_W_PX - 170)
      totalH += vLines.length * 18 + 8
      return { label, vLines }
    })
    totalH += 10

    ensureSpace(totalH + 8)
    const c = current.ctx
    c.fillStyle = '#f8fafc'
    c.strokeStyle = '#cbd5e1'
    c.lineWidth = 1
    roundRect(c, MARGIN_PX, y, CONTENT_W_PX, totalH, 8)
    c.fill()
    c.stroke()

    c.fillStyle = '#0f172a'
    c.font = `bold 14px ${FONT_STACK}`
    c.fillText(cardTitle, MARGIN_PX + 14, y + 24)

    let innerY = y + 46
    for (const row of measured) {
      c.fillStyle = '#64748b'
      c.font = `bold 12px ${FONT_STACK}`
      c.fillText(row.label, MARGIN_PX + 14, innerY)

      c.fillStyle = '#334155'
      c.font = `13px ${FONT_STACK}`
      row.vLines.forEach((line, i) =>
        c.fillText(line, MARGIN_PX + 150, innerY + i * 18),
      )
      innerY += row.vLines.length * 18 + 8
    }
    y += totalH + 12
  }

  // Optional meta block first, then image, then rest
  let imageInserted = false
  const loadedImg = imageUrl ? await loadImage(imageUrl) : null

  for (const block of blocks) {
    if (!imageInserted && block.afterImage) {
      imageInserted = true
      if (loadedImg) {
        drawSectionHeader(imageSectionTitle)
        const maxW = 260
        const maxH = 190
        let w = loadedImg.width
        let h = loadedImg.height
        const ratio = Math.min(maxW / w, maxH / h, 1)
        w *= ratio
        h *= ratio
        ensureSpace(h + 16)
        current.ctx.drawImage(
          loadedImg,
          MARGIN_PX + (CONTENT_W_PX - w) / 2,
          y,
          w,
          h,
        )
        y += h + 18
      }
    }

    if (block.type === 'section') drawSectionHeader(block.title)
    else if (block.type === 'meta') drawMetaRows(block.rows)
    else if (block.type === 'bullets') drawBullets(block.items)
    else if (block.type === 'paragraph') drawParagraph(block.text)
    else if (block.type === 'card') drawCard(block.title, block.rows)
  }

  if (disclaimerText) {
    current.ctx.font = `12px ${FONT_STACK}`
    const dLines = wrapText(current.ctx, disclaimerText, CONTENT_W_PX - 28)
    const dh = dLines.length * 17 + 38
    ensureSpace(dh + 10)
    const c = current.ctx
    c.fillStyle = '#fffbeb'
    c.strokeStyle = '#fcd34d'
    c.lineWidth = 1
    roundRect(c, MARGIN_PX, y, CONTENT_W_PX, dh, 8)
    c.fill()
    c.stroke()

    c.fillStyle = '#92400e'
    c.font = `bold 12px ${FONT_STACK}`
    c.fillText(disclaimerTitle, MARGIN_PX + 14, y + 20)

    c.font = `12px ${FONT_STACK}`
    dLines.forEach((line, i) =>
      c.fillText(line, MARGIN_PX + 14, y + 38 + i * 17),
    )
    y += dh + 10
  }

  const total = pages.length
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  pages.forEach((page, i) => {
    const c = page.ctx
    c.fillStyle = '#94a3b8'
    c.font = `11px ${FONT_STACK}`
    c.textAlign = 'left'
    c.fillText(footerLeft, MARGIN_PX, PAGE_H_PX - 24)
    c.textAlign = 'center'
    c.fillText(footerCenter, PAGE_W_PX / 2, PAGE_H_PX - 24)
    c.textAlign = 'right'
    c.fillText(formatPageFooter(i + 1, total), PAGE_W_PX - MARGIN_PX, PAGE_H_PX - 24)

    if (i > 0) doc.addPage()
    const dataUrl = page.canvas.toDataURL('image/png')
    doc.addImage(dataUrl, 'PNG', 0, 0, PAGE_W_MM, PAGE_H_MM)
  })

  return doc
}

