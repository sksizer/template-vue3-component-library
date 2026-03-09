<!-- PROJECT LOGO -->

<div align="center">
  <a href="https://github.com/kaandesu/vue3-component-library-template">
    <img src="public/logo.webp" alt="Logo" width="110">
  </a>

<br>
<!-- add tech stack badges below -->

![Vue.js](https://img.shields.io/badge/vuejs-%2335495e.svg?style=for-the-badge&logo=vuedotjs&logoColor=%234FC08D) ![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white) ![GitHub Actions](https://img.shields.io/badge/github%20actions-%232671E5.svg?style=for-the-badge&logo=githubactions&logoColor=white) <!-- Title -->

  <h3 align="center">Complete Vue3 Component Library Template</h3>
   <!-- DESCRIPTION -->
  <p align="center">
    An all-in-one solution for crafting Vue3-based Component Library with Vite, complete with built-in GitHub Pages live-demo deployment, automated test-and-build workflows, and Vite-powered unit test configuration, including coverage analysis and a README.md template for your library.
    <br />        
    <br />
    <!-- CHANGER IT WITH YOUR GITHUB PAGES LINK -->
    <a href="https://kaandesu.github.io/vue3-component-library-template/#/">Live Demo</a>
    ·<!-- CHANGER IT WITH YOUR GITHUB ISSUES LINK -->
    <a href="https://github.com/kaandesu/vue3-component-library-template/issues">Report Bug</a>
    ·<!-- CHANGER IT WITH YOUR GITHUB ISSUES LINK -->
    <a href="https://github.com/kaandesu/vue3-component-library-template/issues">Request Feature</a>
  </p>
</div>

<!-- TABLE OF CONTENTS -->
<details>
  <summary>Table of Contents</summary>
  <ol>
    <li><a href="#quick-start">Quick Start</a></li>
    <li><a href="#project-structure">Project Structure</a></li>
    <li><a href="#repository-and-automation-setup">Repository and Automation Setup</a></li>
    <li><a href="#publishing-to-npm">Publishing to NPM</a></li>
    <li><a href="#usage">Usage</a></li>
    <li><a href="#roadmap">Roadmap</a></li>
    <li><a href="#contributing">Contributing</a></li>
    <li><a href="#license">License</a></li>
    <li><a href="#contact">Contact</a></li>
  </ol>
</details>

<br>
<!-- GETTING STARTED -->

## Quick Start

1. **Clone or fork this template:**

   ```bash
   git clone https://github.com/[USERNAME]/vue3-component-library-template.git my-component-lib
   cd my-component-lib
   ```

2. **Install dependencies:**

   ```bash
   pnpm install
   ```

3. **Run the setup script to customize for your library:**

   ```bash
   pnpm setup
   ```

   The setup script will:
   - Ask for your library name, description, and author info
   - Update all package.json files and configuration
   - Optionally remove example components (Button, Header, Page)
   - Optionally reinitialize git history for a fresh start

4. **Verify everything works:**

   ```bash
   pnpm build
   pnpm test
   ```

5. **Start developing:**

   ```bash
   pnpm dev          # playground dev server
   pnpm storybook    # component stories
   ```

## Project Structure

Components live in `packages/core/src/components/`, with each component in its own folder (e.g. `src/components/Button/`). The library entry point is `packages/core/src/index.ts`.

> [!NOTE] This README is a template -- edit it to describe your own library. For feature requests, open an [issue](https://github.com/kaandesu/vue3-component-library-template/issues/new)!

## Repository and Automation Setup

1. **_Workflow Permissions for Automation_**: Visit `https://github.com/[username]/[REPOSITORY]/settings/actions` and add workflow permissions (read & write)..

2. **_Enable Github Pages:_** If you have a live-demo to showcase your package, create a new branch called 'gh-pages' for github pages deployment. (The index.html will be built and deployed to this branch seperately from your plugin build. See [deploy.yaml](.github/workflows/deploy.yaml) workflow, delete the file if you don't need it.)

3. **_Branch Security Rules:_** Visit `https://github.com/[username]/[REPOSITORY]/settings/branches` and set the branch protection rules for `main` and `gh-pages` branches. (Requiring pull request reviews before merging to main branch is highly recommended.)

4. **_Codeowners_**: Edit the codeowners file to add your team members as codeowners. (See [CODEOWNERS](CODEOWNERS) for details)

## Publishing to NPM

> Don't forget to update the version number in `package.json` before publishing or use changeset-bot to update version number.

Before publishing test your package, it is recommended to test it locally. First build your package with `npm run build` and create a symbolic link. <br>

1. Navigate to your package's root directory

```bash
npm link
```

2. Switch to the project where you want to test your package locally

```bash
cd your-test-project-directory
npm link your-package-name
```

> [!NOTE] > `npm link` creates a symbolic link between your package and your test project. So if you build your package again, it will be reflected in your test project as well.

3. Ensure that your package version in `package.json` adheres to semantic versioning
4. Log in to your NPM account

```bash
npm login
```

5. Run the following command to publish your package

```bash
npm publish
```

Congratulations! Your package is now published to npm 🎉 <br>

<!-- USAGE EXAMPLES -->

## Usage

> For user to edit this section:

Use this space to show useful examples of how a project can be used. Additional screenshots, code examples and demos work well in this space. You may also link to more resources.

_For more examples, please refer to the [Documentation](https://example.com)_

<!-- ROADMAP -->

## Roadmap

> For user to edit this section:

- [x] Add vite configuration
- [x] Add vitest
- [x] Add workflows
- [x] Add vitepress documentation
- [ ] Some other stuff
  - [ ] Stuff 1
  - [ ] Stuff 2

<!-- CONTRIBUTING -->

## Contributing

Contributions to the project is highly appreciated. If you have any suggestions/questions/requests please consider [opening an issue](https://github.com/kaandesu/vue3-component-library-template/issues/new). If you want to contribute to the project, fixing an open issue is greatly recommended and appreciated. To see the all contribution rules please check the [contribution rules](CONTRIBUTING.md).

<!-- LICENSE -->

## License

Distributed under the MIT License. See [LICENSE](LICENSE.md) for more information.

<!-- CONTACT -->

## Contact

> For user to edit this section:

Your Name - [@your_twitter](https://twitter.com/your_username) - email@example.com

Project Link: [https://github.com/your_username/repo_name](https://github.com/your_username/repo_name)
