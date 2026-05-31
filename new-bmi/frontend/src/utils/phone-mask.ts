/** Foydalanuvchi yozgan raqamlarni +998 (XX) XXX-XX-XX formatiga o'tkazadi */
export const formatUzPhone = (raw: string): string => {
    // Faqat raqamlarni olish (+998 dan keyin)
    const digits = raw.replace(/\D/g, "").replace(/^998/, "");
    const d = digits.slice(0, 9); // max 9 ta raqam (operator + nomer)

    let result = "+998";
    if (d.length === 0) return result;

    if (d.length <= 2) {
        result += ` (${d}`;
    } else if (d.length <= 5) {
        result += ` (${d.slice(0, 2)}) ${d.slice(2)}`;
    } else if (d.length <= 7) {
        result += ` (${d.slice(0, 2)}) ${d.slice(2, 5)}-${d.slice(5)}`;
    } else {
        result += ` (${d.slice(0, 2)}) ${d.slice(2, 5)}-${d.slice(5, 7)}-${d.slice(7)}`;
    }
    return result;
};

/** Masked formatdan API uchun oddiy +998XXXXXXXXX ga o'tkazadi */
export const toApiPhone = (masked: string): string => {
    const digits = masked.replace(/\D/g, "");
    return digits.startsWith("998") ? `+${digits}` : `+998${digits}`;
};

/** Validatsiya: +998XXXXXXXXX (12 belgili) */
export const isValidUzPhone = (masked: string): boolean =>
    toApiPhone(masked).length === 13;
