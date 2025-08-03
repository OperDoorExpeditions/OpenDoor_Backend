import fetch from 'node-fetch';

const testDuplicateSlugHandling = async () => {
  try {
    // Create first blog
    console.log('Creating first blog...');
    const response1 = await fetch('http://localhost:5000/api/v1/blogs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: 'Duplicate Title Test',
        content: 'This is the first blog with this title.',
        author: 'Test Author'
      })
    });

    const data1 = await response1.json();
    console.log('First blog slug:', data1.data.slug);

    // Create second blog with same title
    console.log('\nCreating second blog with same title...');
    const response2 = await fetch('http://localhost:5000/api/v1/blogs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: 'Duplicate Title Test',
        content: 'This is the second blog with the same title.',
        author: 'Test Author'
      })
    });

    const data2 = await response2.json();
    console.log('Second blog slug:', data2.data.slug);

    if (data1.data.slug !== data2.data.slug) {
      console.log('✅ Duplicate slug handling works correctly!');
      console.log(`First slug: ${data1.data.slug}`);
      console.log(`Second slug: ${data2.data.slug}`);
    } else {
      console.log('❌ Duplicate slug handling failed!');
    }
  } catch (error) {
    console.error('Error testing duplicate slug handling:', error);
  }
};

testDuplicateSlugHandling(); 