// GET /api/gas -> latest weekly average price of regular gasoline for the West Coast states
// outside California (Arizona's region), from the U.S. Energy Information Administration.
// EIA publishes these tables openly, no API key needed. Cached at the edge for 12 hours.
const SRC = 'https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=EMM_EPMR_PTE_R5XCA_DPG&f=W';

module.exports = async (req, res) => {
  try {
    const r = await fetch(SRC, { headers: { 'user-agent': 'wmcarpool gas price check' } });
    if (!r.ok) throw new Error('EIA ' + r.status);
    const html = await r.text();
    // turn the table into plain text: "... 10/05 5.116 10/12 5.071 ..." (oldest to newest), then take the last pair
    const text = html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
    const pairs = [...text.matchAll(/\b(\d{2}\/\d{2})\s+(\d\.\d{3})\b/g)].filter(m => +m[2] > 1 && +m[2] < 10);
    const prices = pairs.map(m => +m[2]), dates = pairs.map(m => m[1]);
    if (!prices.length) throw new Error('no prices found');
    res.setHeader('Cache-Control', 's-maxage=43200, stale-while-revalidate=86400');
    res.status(200).json({
      price: prices[prices.length - 1],
      week: dates.length ? dates[dates.length - 1] : '',
      label: 'U.S. Energy Information Administration weekly average for Arizona and the other western states outside California',
      source: 'https://www.eia.gov/petroleum/gasdiesel/'
    });
  } catch (e) {
    res.setHeader('Cache-Control', 's-maxage=600');
    res.status(502).json({ error: 'Gas price unavailable right now' });
  }
};
