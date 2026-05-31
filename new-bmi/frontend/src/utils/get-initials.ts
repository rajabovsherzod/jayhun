function wordInitial(word: string): string {
    return word[0]?.toUpperCase() ?? "";
}

export function getInitials(fullName: string | null | undefined): string {
    if (!fullName?.trim()) return "?";
    const parts = fullName.trim().split(/\s+/).slice(0, 2);
    return parts.map(wordInitial).join("");
}
