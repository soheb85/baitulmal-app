// The old Excel records have all been imported (December 2026). Imported years count
// towards a family's 3 rations, so importing again would use up rations by mistake.
// This switches off "Import Past Records" and "Bulk Excel Import", on screen and on the server.
export const LEGACY_IMPORT_ENABLED: boolean = false;
export const LEGACY_IMPORT_CLOSED = "Importing old records is switched off. All old data is already imported.";
