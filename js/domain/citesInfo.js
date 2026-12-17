export const CITES_DESCRIPTIONS = {
  None: 'Unlisted on CITES: No CITES international trade permits required (standard national forestry and Lacey Act rules still apply).',
  'Appendix II': 'CITES Appendix II: Raw lumber and billets require CITES export permits. Under Annotation #15, finished musical instruments with <=10 kg of regulated wood are exempt.',
  'Appendix I': 'CITES Appendix I: Strict international commercial ban (e.g., Dalbergia nigra). Border crossings require a pre-1992 Pre-Convention certificate.',
  'Precautionary (App. I/II)': 'Precautionary Genus Rule: Undocumented wood from a regulated genus (such as unspecified Dalbergia or Swietenia) defaults to strictest customs scrutiny.'
};

export function getCitesTooltip(status) {
  return CITES_DESCRIPTIONS[status] || CITES_DESCRIPTIONS.None;
}
