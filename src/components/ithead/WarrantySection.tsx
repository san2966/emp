import React, { useState, useEffect } from 'react';
import { Shield, AlertTriangle } from 'lucide-react';

interface WarrantyItem {
  id: string;
  serialNumber: string;
  warrantyTill: string;
  assetName: string;
  brand: string;
}

export const WarrantySection: React.FC = () => {
  const [warrantyItems, setWarrantyItems] = useState<WarrantyItem[]>([]);

  useEffect(() => {
    // Load warranty data from IT assets
    const itAssets = localStorage.getItem('it_assets');
    if (itAssets) {
      const assets = JSON.parse(itAssets);
      const warranties = assets.map((asset: any) => ({
        id: asset.id,
        serialNumber: asset.serialNumber,
        warrantyTill: asset.warrantyTill,
        assetName: asset.assetType,
        brand: asset.brandName
      }));
      setWarrantyItems(warranties);
    }
  }, []);

  const isExpiringSoon = (warrantyDate: string) => {
    const today = new Date();
    const warranty = new Date(warrantyDate);
    const diffTime = warranty.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30 && diffDays > 0;
  };

  const isExpired = (warrantyDate: string) => {
    const today = new Date();
    const warranty = new Date(warrantyDate);
    return warranty < today;
  };

  return (
    <div className="h-64 flex flex-col">
      <div className="flex-1 overflow-y-auto space-y-2">
        {warrantyItems.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-4">No warranty data available</p>
        ) : (
          warrantyItems.map(item => (
            <div key={item.id} className="p-3 bg-gray-50 rounded-lg border">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <span className="font-medium text-gray-800 text-sm">{item.serialNumber}</span>
                    {(isExpired(item.warrantyTill) || isExpiringSoon(item.warrantyTill)) && (
                      <AlertTriangle className="w-4 h-4 text-orange-500" />
                    )}
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    {item.brand} {item.assetName}
                  </p>
                </div>
                <div className="text-right">
                  <p className={`text-xs font-medium ${
                    isExpired(item.warrantyTill) 
                      ? 'text-red-600' 
                      : isExpiringSoon(item.warrantyTill)
                      ? 'text-orange-600'
                      : 'text-green-600'
                  }`}>
                    {new Date(item.warrantyTill).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-500">
                    {isExpired(item.warrantyTill) 
                      ? 'Expired' 
                      : isExpiringSoon(item.warrantyTill)
                      ? 'Expiring Soon'
                      : 'Active'}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};