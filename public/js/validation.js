document.addEventListener("DOMContentLoaded", () => {
    const forms = document.querySelectorAll(".needs-validation");

    // Function to check if a single required field is valid or invalid
    const validateField = (field) => {
        // Check if user only typed spaces, or if browser validity fails
        const isEmptySpaces = field.value.trim() === "";
        const isValid = field.checkValidity() && !isEmptySpaces;

        if (isValid) {
            field.classList.remove("is-invalid");
            field.classList.add("is-valid");
        } else {
            field.classList.remove("is-valid");
            field.classList.add("is-invalid");
        }
        return isValid;
    };

    forms.forEach((form) => {
        const requiredFields = form.querySelectorAll("input[required], textarea[required], select[required]");

        // 1. Live feedback while typing or when clicking out of a field
        requiredFields.forEach((field) => {
            field.addEventListener("input", () => validateField(field));
            field.addEventListener("blur", () => validateField(field));
        });

        // 2. Check all required fields when Submit button is clicked
        form.addEventListener("submit", (event) => {
            let isFormValid = true;

            requiredFields.forEach((field) => {
                const fieldValid = validateField(field);
                if (!fieldValid) {
                    isFormValid = false;
                }
            });

            // Stop form submission if any required field is wrong/empty
            if (!isFormValid) {
                event.preventDefault();
                event.stopPropagation();
            }
        });
    });
});