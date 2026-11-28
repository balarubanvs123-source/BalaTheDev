# BalaTheDev

A static developer portfolio built with HTML, CSS, and JavaScript. It includes the illustrated city menu, project and skills scenes, and the original City Circuit music track.

## 1. Create a GitHub repository

1. Sign in to https://github.com/new and create a repository named BalaTheDev.
2. Choose Public or Private, then create it without adding a README, .gitignore, or license.
3. Extract this ZIP, open PowerShell in the extracted BalaTheDev-Netlify-Setup folder, and run:

    git init
    git add .
    git commit -m "Add BalaTheDev portfolio"
    git branch -M main
    git remote add origin https://github.com/YOUR-GITHUB-USERNAME/BalaTheDev.git
    git push -u origin main

Replace YOUR-GITHUB-USERNAME with your GitHub username. If Git asks for your name or email first, configure the name and email associated with your GitHub account:

    git config --global user.name "Your Name"
    git config --global user.email "your-github-email@example.com"

If GitHub asks you to authenticate, follow its sign-in flow. GitHub does not accept an account password for Git over HTTPS.

## 2. Deploy through Netlify and link GitHub

1. Sign in to https://app.netlify.com/ and select Add new site, then Import an existing project.
2. Choose GitHub, approve the repository connection, and select BalaTheDev.
3. Set the publish directory to dist. Leave the build command empty.
4. Select Deploy site. Netlify publishes the portfolio and can redeploy it when you push future changes.

The included netlify.toml already sets dist as the publish directory. Netlify does not need a build command for this site.

## 3. Optional manual deploy

For a one-time deploy without linking GitHub, use Netlify's manual deploy page and drag the dist folder into the deploy area. Linking the GitHub repository lets new commits deploy automatically.

## Local preview

Open dist/index.html in a browser. For the closest match to hosting, use a local static server such as VS Code's Live Server extension and serve the dist folder.

## Site files

- dist/index.html contains the homepage.
- dist/city.css and dist/city.js power the cinematic navigation and interactions.
- dist/assets/ contains images, fonts, and music.
- Other folders in dist/ contain project, skills, and about pages.
