import fetch from 'node-fetch';
import fs from 'fs';

const BASE_URL = 'http://localhost:5000/api/packages';

// Test CSV Export
const testCSVExport = async () => {
  try {
    console.log('📊 Testing CSV Export...');
    
    const response = await fetch(`${BASE_URL}/export/csv`);
    
    if (response.ok) {
      const csvContent = await response.text();
      
      // Save to file
      const filename = `packages_export_${new Date().toISOString().split('T')[0]}.csv`;
      fs.writeFileSync(filename, csvContent);
      
      console.log('✅ CSV Export successful!');
      console.log(`📁 File saved as: ${filename}`);
      console.log(`📄 Content length: ${csvContent.length} characters`);
      
      // Show first few lines
      const lines = csvContent.split('\n').slice(0, 3);
      console.log('\n📋 First few lines:');
      lines.forEach((line, index) => {
        console.log(`${index + 1}: ${line.substring(0, 100)}...`);
      });
      
      return csvContent;
    } else {
      const error = await response.json();
      console.log('❌ CSV Export failed:', error);
      return null;
    }
  } catch (error) {
    console.error('Error testing CSV export:', error);
    return null;
  }
};

// Test CSV Import
const testCSVImport = async (csvContent) => {
  try {
    console.log('\n📥 Testing CSV Import...');
    
    // Create a test CSV file for import
    const testCSV = `ID,Name,Slug,Description,Overview,Duration,Original Price,Offer Price,Advance Payment,City,State,Region,Category,Max Participants,Is Active,Is Featured,Start Date,End Date,Trip Type,Season,Rating,Views,Bookings Count,Tags,Labels,Standout Reason,Is New,Is Trending,Trending Score,Created At,Updated At
,Test Package 1,test-package-1,"This is a test package description","This is a test package overview","2 Days","5000","4500","2000","Mumbai","Maharashtra","Western India","Adventure","10","Yes","No","2024-01-15","2024-01-17","Trek","Winter","4.5","100","25","adventure,test","new package","Best value for money","Yes","No","0","2024-01-01T00:00:00.000Z","2024-01-01T00:00:00.000Z"
,Test Package 2,test-package-2,"This is another test package description","This is another test package overview","3 Days","8000","7200","3000","Delhi","Delhi","Northern India","Cultural","15","Yes","Yes","2024-02-01","2024-02-04","Backpack","Spring","4.8","150","30","cultural,heritage","popular","Amazing cultural experience","No","Yes","85","2024-01-01T00:00:00.000Z","2024-01-01T00:00:00.000Z"`;

    // Create FormData for file upload
    const FormData = await import('form-data');
    const form = new FormData();
    
    // Create a buffer from the CSV content
    const buffer = Buffer.from(testCSV, 'utf-8');
    form.append('csvFile', buffer, {
      filename: 'test_packages.csv',
      contentType: 'text/csv'
    });

    const response = await fetch(`${BASE_URL}/import/csv`, {
      method: 'POST',
      body: form,
      headers: form.getHeaders()
    });

    const result = await response.json();
    
    if (response.ok) {
      console.log('✅ CSV Import successful!');
      console.log('📊 Import Results:', result);
    } else {
      console.log('❌ CSV Import failed:', result);
    }
  } catch (error) {
    console.error('Error testing CSV import:', error);
  }
};

// Run tests
const runTests = async () => {
  console.log('🚀 Starting CSV Export/Import Tests...\n');
  
  // Test export first
  const exportedCSV = await testCSVExport();
  
  if (exportedCSV) {
    // Test import
    await testCSVImport(exportedCSV);
  }
  
  console.log('\n✨ Tests completed!');
};

runTests(); 