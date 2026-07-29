document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('locator-form');
    const input = document.getElementById('phone-number');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const spinner = submitBtn.querySelector('.spinner');
    
    const resultContainer = document.getElementById('result-container');
    const errorContainer = document.getElementById('error-container');
    const resRegion = document.getElementById('res-region');
    const resCarrier = document.getElementById('res-carrier');
    const errorMessage = document.getElementById('error-message');

    // Only allow numbers
    input.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/[^0-9]/g, '').slice(0, 10);
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const number = input.value;
        if (number.length !== 10) {
            showError('Please enter a valid 10-digit number.');
            return;
        }

        // Reset UI
        hideError();
        resultContainer.classList.add('hidden');
        setLoading(true);

        try {
            const response = await fetch('/api/locate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ phone_number: '+91' + number })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Failed to locate number.');
            }

            showResult(data);
        } catch (error) {
            showError(error.message);
        } finally {
            setLoading(false);
        }
    });

    function setLoading(isLoading) {
        if (isLoading) {
            btnText.classList.add('hidden');
            spinner.classList.remove('hidden');
            submitBtn.disabled = true;
        } else {
            btnText.classList.remove('hidden');
            spinner.classList.add('hidden');
            submitBtn.disabled = false;
        }
    }

    function showResult(data) {
        resRegion.textContent = data.region || 'Unknown';
        resCarrier.textContent = data.carrier || 'Unknown';
        resultContainer.classList.remove('hidden');
    }

    function showError(msg) {
        errorMessage.textContent = msg;
        errorContainer.classList.remove('hidden');
    }
    
    function hideError() {
        errorContainer.classList.add('hidden');
    }
});
