@description('Location for all resources')
param location string = resourceGroup().location

@description('Storage account name for document blobs (must be globally unique)')
param storageAccountName string = 'auditflowstorage${uniqueString(resourceGroup().id)}'

resource sa 'Microsoft.Storage/storageAccounts@2023-06-01' = {
  name: storageAccountName
  location: location
  sku: {
    name: 'Standard_LRS'
  }
  kind: 'StorageV2'
  properties: {
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
  }
}

// Placeholder for Cognitive Services / Azure AI resource (create via portal or az cli)
output storageAccount string = sa.name
