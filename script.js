document.addEventListener('DOMContentLoaded', function() {
    // Add a fade-in effect when the page loads
    document.body.classList.add('loaded');
    
    // Optional: Add analytics tracking for button clicks
    const trackButtonClick = (buttonType) => {
        console.log(`Button clicked: ${buttonType}`);
        // Add actual analytics tracking code here if needed
    };
    
    // Add click event listeners to buttons
    document.querySelector('.matterport-btn').addEventListener('click', () => {
        trackButtonClick('Matterport');
    });
    
    document.querySelector('.realtor-btn').addEventListener('click', () => {
        trackButtonClick('Realtor');
    });
});
