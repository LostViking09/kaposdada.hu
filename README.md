# House Sale Landing Page

A simple, mobile-responsive landing page for a house sale with two main call-to-action buttons.

## Features

- Clean, eye-catching design
- Mobile-responsive layout
- Full-screen background image
- Two main CTA buttons (Matterport 3D Tour and Realtor Page)
- Smooth loading animation
- Ready for GitHub Pages deployment

## Setup Instructions

1. **Add your house image:**
   - Place your house image in the `img` folder
   - Name it `house-background.jpg` or update the image path in `styles.css`

2. **Update the button URLs:**
   - Open `index.html`
   - Find the button links and replace the `#` placeholders with your actual URLs:
     ```html
     <a href="YOUR_MATTERPORT_URL_HERE" class="btn matterport-btn">
     <a href="YOUR_REALTOR_URL_HERE" class="btn realtor-btn">
     ```

3. **Deploy to GitHub Pages:**
   - Push this repository to GitHub
   - Go to repository Settings > Pages
   - Select the main branch as the source
   - Click Save
   - Your site will be published at `https://yourusername.github.io/repository-name/`
