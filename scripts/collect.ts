import { insertProducts } from '../lib/db';
import { collectMercariKeyword } from '../lib/collectors/mercari-playwright';

async function main() {
  const keyword = process.argv.slice(2).join(' ') || 'iPhoneケース';
  const rows = await collectMercariKeyword({ keyword, headless: false });
  insertProducts(rows);
  console.log(`${keyword}: ${rows.length}件保存しました`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
