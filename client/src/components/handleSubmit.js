const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      // Get token from localStorage
      const token = JSON.parse(localStorage.getItem('currentUser'))?.token;
      if (!token) {
        alert('Please login again to add products');
        return;
      }

      // Create product data object
      const productData = {
        name: formData.name,
        category: formData.category,
        quantity: parseFloat(formData.quantity),
        unit: formData.unit,
        price: parseFloat(formData.price),
        description: formData.description || '',
        harvestDate: formData.harvestDate,
        images: (formData.images || []).slice(0, 3),
        status: 'available'
      };

      // Send to server
      const response = await fetch('http://localhost:5000/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(productData)
      });

      const data = await response.json();

      if (data.success) {
        // Reset form
        setFormData({
          name: '',
          category: '',
          quantity: '',
          unit: 'kg',
          price: '',
          description: '',
          harvestDate: '',
          images: []
        });
        
        alert('Product added successfully!');
        
        // Notify parent component
        if (onProductAdded) {
          onProductAdded();
        }
      } else {
        throw new Error(data.error || 'Failed to add product');
      }
    } catch (error) {
      console.error("Error adding product:", error);
      alert(error.message || 'Failed to add product. Please try again.');
    }
  };