import fetch from 'node-fetch';

const testBlogCreation = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/v1/blogs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: 'Test Blog Post - Fixed Slug Issue',
        content: 'This is a test blog post to verify that the slug generation is working correctly.',
        author: 'Test Author'
      })
    });

    const data = await response.json();
    console.log('Response status:', response.status);
    console.log('Response data:', JSON.stringify(data, null, 2));

    if (response.ok) {
      console.log('✅ Blog creation successful!');
      console.log('Generated slug:', data.data.slug);
    } else {
      console.log('❌ Blog creation failed!');
    }
  } catch (error) {
    console.error('Error testing blog creation:', error);
  }
};

testBlogCreation(); 