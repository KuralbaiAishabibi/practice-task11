async function addProduct() {
    const name = document.getElementById('name').value;
    const price = document.getElementById('price').value;
    const category = document.getElementById('category').value;

    const message = document.getElementById('message');

    const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name,
            price: Number(price),
            category
        })
    });

    const data = await response.json();

    if (response.status === 201) {
        message.textContent = '✅ Product saved to database';
        message.style.color = 'green';
        loadProducts();
    } else {
        message.textContent = data.error;
        message.style.color = 'red';
    }
}

async function loadProducts() {
    const response = await fetch('/api/products');
    const data = await response.json();

    const container = document.getElementById('products');
    container.innerHTML = '';

    data.products.forEach(product => {
        const div = document.createElement('div');
        div.className = 'product';
        div.textContent = `${product.name} | $${product.price} | ${product.category}`;
        container.appendChild(div);
    });
}
