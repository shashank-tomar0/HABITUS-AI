const fs = require('fs');

try {
  if (fs.existsSync('c:\\Users\\dell\\Desktop\\habitus-ai-arena\\app\\page.tsx')) {
    fs.unlinkSync('c:\\Users\\dell\\Desktop\\habitus-ai-arena\\app\\page.tsx');
    console.log('Deleted app/page.tsx');
  }
} catch (e) {
  console.log('Error deleting page.tsx:', e);
}

try {
  if (fs.existsSync('c:\\Users\\dell\\Desktop\\habitus-ai-arena\\app\\(admin)\\dashboard')) {
    fs.renameSync(
      'c:\\Users\\dell\\Desktop\\habitus-ai-arena\\app\\(admin)\\dashboard',
      'c:\\Users\\dell\\Desktop\\habitus-ai-arena\\app\\(admin)\\admin'
    );
    console.log('Renamed (admin)/dashboard -> admin');
  }
} catch (e) {
  console.log('Error renaming admin dashboard:', e);
}

try {
  if (fs.existsSync('c:\\Users\\dell\\Desktop\\habitus-ai-arena\\app\\(retailer)\\dashboard')) {
    fs.renameSync(
      'c:\\Users\\dell\\Desktop\\habitus-ai-arena\\app\\(retailer)\\dashboard',
      'c:\\Users\\dell\\Desktop\\habitus-ai-arena\\app\\(retailer)\\retailer'
    );
    console.log('Renamed (retailer)/dashboard -> retailer');
  }
} catch (e) {
  console.log('Error renaming retailer dashboard:', e);
}
