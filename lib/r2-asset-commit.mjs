/**
 * Ghi object trước, sau đó ghi metadata D1.
 * Nếu một trong hai bước lỗi, cố gắng xóa object và luôn giữ nguyên lỗi gốc.
 * @param {{
 *   put: () => Promise<unknown>,
 *   persist: () => Promise<unknown>,
 *   rollback?: () => Promise<unknown>,
 *   onRollbackError?: (error: unknown) => void
 * }} operations
 */
export async function commitStoredAsset({put,persist,rollback,onRollbackError}) {
  try {
    await put();
    return await persist();
  } catch (error) {
    if (rollback) {
      try {
        await rollback();
      } catch (rollbackError) {
        try { onRollbackError?.(rollbackError); } catch {}
      }
    }
    throw error;
  }
}
