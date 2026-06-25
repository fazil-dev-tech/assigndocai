import { checkPermission, canUseEngine, getWordLimit } from '../src/utils/planConfig.js';

describe('Plan Configuration Enterprise Logic', () => {
  describe('FREE Plan', () => {
    it('should have a 2000 word limit', () => {
      expect(getWordLimit('FREE')).toBe(2000);
    });

    it('should allow fast_draft engine', () => {
      expect(canUseEngine('FREE', 'fast_draft')).toBe(true);
    });

    it('should deny professional engine', () => {
      expect(canUseEngine('FREE', 'professional')).toBe(false);
    });

    it('should allow basic_pdf export', () => {
      expect(checkPermission('FREE', 'basic_pdf')).toBe(true);
    });

    it('should deny true_docx export', () => {
      expect(checkPermission('FREE', 'true_docx')).toBe(false);
    });
  });

  describe('PRO Plan', () => {
    it('should have an 8000 word limit', () => {
      expect(getWordLimit('PRO')).toBe(8000);
    });

    it('should allow professional engine', () => {
      expect(canUseEngine('PRO', 'professional')).toBe(true);
    });

    it('should allow true_docx export', () => {
      expect(checkPermission('PRO', 'true_docx')).toBe(true);
    });
    
    it('should deny custom_branding', () => {
      expect(checkPermission('PRO', 'custom_branding')).toBe(false);
    });
  });

  describe('ENTERPRISE Plan', () => {
    it('should have a 25000 word limit', () => {
      expect(getWordLimit('ENTERPRISE')).toBe(25000);
    });

    it('should allow deep_research engine', () => {
      expect(canUseEngine('ENTERPRISE', 'deep_research')).toBe(true);
    });

    it('should allow custom_branding', () => {
      expect(checkPermission('ENTERPRISE', 'custom_branding')).toBe(true);
    });
  });

  describe('Fallback Logic', () => {
    it('should default unknown plans to FREE limits', () => {
      expect(getWordLimit('UNKNOWN_PLAN')).toBe(2000);
      expect(canUseEngine(null, 'professional')).toBe(false);
      expect(checkPermission(undefined, 'true_docx')).toBe(false);
    });
  });
});
