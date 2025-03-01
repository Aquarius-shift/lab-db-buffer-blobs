# Storefront operations review

- **#201** Database backups grow by several megabytes whenever staff add a product or a customer changes their avatar. The storage bill for the bucket has not moved. Records created by the sample data show the same growth.
- **#202** The catalog page stalls on mobile connections with only five products. Its data response should stay under 50 KB, and shoppers must still see every picture.
- **#203** Support found a text file and an SVG saved as product pictures, along with uploads far above the published limit. Uploading the same picture again also uses more storage each time.
