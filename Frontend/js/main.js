const apiUrl = 'http://localhost:5030/api/ProductApi';
let productModal = null;

document.addEventListener('DOMContentLoaded', function () {
    productModal = new bootstrap.Modal(document.getElementById('productModal'));
    fetchProducts();
    document.getElementById('btnAdd').addEventListener('click', addProduct);
    document.getElementById('btnLoad').addEventListener('click', fetchProducts);
});

function fetchProducts() {
    fetch(apiUrl)
        .then(handleResponse)
        .then(data => displayProducts(data))
        .catch(error => console.error('Fetch error:', error.message));
}

// Handle fetch response, check for error, and parse JSON
function handleResponse(response) {
    if (!response.ok && response.status !== 204) throw new Error('Network response was not ok');
    return response.status === 204 ? null : response.json();
}

// Display products in the HTML table
function displayProducts(products) {
    const bookList = document.getElementById('bookList');
    bookList.innerHTML = ''; // Clear existing products
    if (products) {
        products.forEach(product => {
            bookList.innerHTML += createProductRow(product);
        });
    }
    // Attach event listeners after rendering
    attachRowEvents();
}

// Create HTML table row for a product
function createProductRow(product) {
    return `
        <tr>
            <td>${product.id}</td>
            <td>${product.name}</td>
            <td>${product.price}</td>
            <td>${product.description}</td>
            <td>
                <button class="btn btn-danger btn-sm delete-btn" data-id="${product.id}">Delete</button>
                <button class="btn btn-warning btn-sm edit-btn" data-id="${product.id}">Edit</button>
                <button class="btn btn-primary btn-sm view-btn" data-id="${product.id}">View</button>
            </td>
        </tr>
    `;
}

function attachRowEvents() {
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => deleteProduct(btn.dataset.id));
    });
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', () => editProduct(btn.dataset.id));
    });
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', () => viewProduct(btn.dataset.id));
    });
}

// Add a new product
function addProduct() {
    const productData = {
        name: document.getElementById('bookName').value,
        price: parseFloat(document.getElementById('price').value) || 0,
        description: document.getElementById('description').value,
    };

    fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
    })
    .then(handleResponse)
    .then(data => {
        console.log('Product added:', data);
        fetchProducts(); // Refresh the product list
        resetForm();
    })
    .catch(error => console.error('Error:', error));
}

// Load product into form for editing
function editProduct(id) {
    fetch(`${apiUrl}/${id}`)
        .then(handleResponse)
        .then(product => {
            document.getElementById('bookName').value = product.name;
            document.getElementById('price').value = product.price;
            document.getElementById('description').value = product.description;
            document.getElementById('btnUpdate').dataset.id = product.id;
            document.getElementById('btnAdd').classList.add('d-none');
            document.getElementById('btnLoad').classList.add('d-none');
            document.getElementById('btnUpdate').classList.remove('d-none');
            // Attach update listener (only once)
            const btnUpdate = document.getElementById('btnUpdate');
            btnUpdate.replaceWith(btnUpdate.cloneNode(true)); // remove old listeners
            document.getElementById('btnUpdate').addEventListener('click', updateProduct);
        })
        .catch(error => console.error('Error:', error));
}

// Update the product
function updateProduct() {
    const id = parseInt(document.getElementById('btnUpdate').dataset.id);
    const productData = {
        id: id,
        name: document.getElementById('bookName').value,
        price: parseFloat(document.getElementById('price').value) || 0,
        description: document.getElementById('description').value,
    };

    fetch(`${apiUrl}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
    })
    .then(response => {
        if (response.ok || response.status === 204) {
            console.log('Product updated successfully.');
            fetchProducts();
            resetForm();
        } else {
            console.error('Failed to update product.');
        }
    })
    .catch(error => console.error('Error:', error));
}

// Delete a product
function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        fetch(`${apiUrl}/${id}`, {
            method: 'DELETE',
        })
        .then(response => {
            if (response.ok || response.status === 204) {
                console.log('Product deleted successfully.');
                fetchProducts();
            } else {
                console.error('Failed to delete product.');
            }
        })
        .catch(error => console.error('Error:', error));
    }
}

// View product details in modal
function viewProduct(id) {
    fetch(`${apiUrl}/${id}`)
        .then(handleResponse)
        .then(product => {
            document.getElementById('viewId').textContent = product.id;
            document.getElementById('viewName').textContent = product.name;
            document.getElementById('viewPrice').textContent = product.price;
            document.getElementById('viewDescription').textContent = product.description;
            productModal.show();
        })
        .catch(error => console.error('Error:', error));
}

function resetForm() {
    document.getElementById('bookName').value = '';
    document.getElementById('price').value = '';
    document.getElementById('description').value = '';
    document.getElementById('btnAdd').classList.remove('d-none');
    document.getElementById('btnLoad').classList.remove('d-none');
    document.getElementById('btnUpdate').classList.add('d-none');
}
