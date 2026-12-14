import { describe, expect, it } from 'vitest'
import { countLabel } from './useCopyText'

describe('countLabel', () => {
  it('counts the words copied from the print', () => {
    expect(countLabel('Reunião às 16h\ncom a equipe')).toBe(
      '6 palavras copiadas · pronto para colar',
    )
    expect(countLabel('Oi')).toBe('1 palavra copiada · pronto para colar')
  })
})
