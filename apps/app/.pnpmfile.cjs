function readPackage(pkg, context) {
  // Ensure correct package manager is detected
  if (pkg.name === 'app') {
    pkg.packageManager = 'pnpm@9.0.0';
  }
  return pkg;
}

module.exports = {
  hooks: {
    readPackage
  }
};