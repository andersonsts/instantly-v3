export type FilterType = 'inbox' | 'important' | 'sent' | 'trash';

/**
 * Gets the display title for a filter type.
 */
export function getFilterTitle(filter: FilterType | string): string {
  switch (filter) {
    case 'important':
      return 'Important';
    case 'sent':
      return 'Sent';
    case 'trash':
      return 'Trash';
    default:
      return 'Inbox';
  }
}
