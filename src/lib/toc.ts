import * as interfaces from './interfaces.ts'
import { buildHeadingId } from './blog-helpers.ts'

export const collectTocBlocks = (
  items: interfaces.Block[]
): interfaces.Block[] =>
  items.flatMap((block) => {
    const children = [
      ...(block.ColumnList?.Columns.flatMap(
        (column) => column.Children ?? []
      ) ?? []),
      ...(block.Paragraph?.Children ?? []),
      ...(block.BulletedListItem?.Children ?? []),
      ...(block.NumberedListItem?.Children ?? []),
      ...(block.ToDo?.Children ?? []),
      ...(block.Quote?.Children ?? []),
      ...(block.Callout?.Children ?? []),
      ...(block.SyncedBlock?.Children ?? []),
      ...(block.Toggle?.Children ?? []),
      ...(block.Heading1?.Children ?? []),
      ...(block.Heading2?.Children ?? []),
      ...(block.Heading3?.Children ?? []),
    ]
    const own = ['heading_1', 'heading_2', 'heading_3'].includes(block.Type)
      ? [block]
      : []
    return own.concat(collectTocBlocks(children))
  })

export interface TocItem {
  id: string
  label: string
  level: number
}

export const getTocHeadings = (items: interfaces.Block[]): TocItem[] =>
  collectTocBlocks(items)
    .map((block): TocItem | null => {
      const heading = block.Heading1 || block.Heading2 || block.Heading3
      if (!heading) {
        return null
      }
      const id = buildHeadingId(heading)
      const label = heading.RichTexts.map(
        (richText: interfaces.RichText) => richText.PlainText
      )
        .join('')
        .trim()
      if (!id || !label) {
        return null
      }
      const level =
        block.Type === 'heading_1' ? 1 : block.Type === 'heading_2' ? 2 : 3
      return { id, label, level }
    })
    .filter((item): item is TocItem => item !== null)
