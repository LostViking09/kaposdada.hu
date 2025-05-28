document.addEventListener('DOMContentLoaded', function() {
    // Add a fade-in effect when the page loads
    document.body.classList.add('loaded');
    
    // Function to adjust the tour container height based on header size
    const adjustTourContainerHeight = () => {
        const header = document.querySelector('.header');
        const tourContainer = document.querySelector('.tour-container');
        const padding = 16; // Equal to var(--spacing-sm) in pixels (1rem)
        
        if (header && tourContainer) {
            const headerHeight = header.offsetHeight;
            const windowHeight = window.innerHeight;
            
            // Set the tour container height to viewport height minus header height minus padding
            tourContainer.style.height = `${windowHeight - headerHeight - padding}px`;
        }
    };
    
    // Adjust height initially
    adjustTourContainerHeight();
    
    // Adjust height on window resize
    window.addEventListener('resize', adjustTourContainerHeight);
    
    // Optional: Add analytics tracking for button clicks
    const trackButtonClick = (buttonType) => {
        console.log(`Button clicked: ${buttonType}`);
        // Add actual analytics tracking code here if needed
    };
    
    // Add click event listeners to buttons
    document.querySelector('.matterport-btn')?.addEventListener('click', () => {
        trackButtonClick('Matterport');
    });
    
    document.querySelector('.realtor-btn')?.addEventListener('click', () => {
        trackButtonClick('Realtor');
    });
});
