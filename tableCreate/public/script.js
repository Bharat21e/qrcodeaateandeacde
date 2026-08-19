document.getElementById('open-btn').addEventListener('click', async () => {
    const statusElement = document.getElementById('status');
    statusElement.textContent = 'Processing...';
  
    try {
      const response = await fetch('/create', { method: 'POST' });
      const result = await response.json();
  
      if (result.success) {
        statusElement.textContent = `Database and table created with name: ${result.tableName}`;
      } else {
        statusElement.textContent = `Error: ${result.message}`;
        statusElement.style.color = 'red';
      }
    } catch (error) {
      statusElement.textContent = 'Server error. Please try again later.';
      statusElement.style.color = 'red';
    }
  });
  