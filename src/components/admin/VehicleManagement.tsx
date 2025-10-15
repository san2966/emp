import React, { useState } from 'react';
import { Plus, Car, Bike, Upload, Fuel } from 'lucide-react';
import { Modal } from '../Modal';
import { useSupabaseData } from '../../hooks/useSupabaseData';

interface Vehicle {
  id: string;
  vehicleType: 'Bike' | 'Car' | 'Other';
  brand: string;
  model: string;
  numberPlate: string;
  createdAt: string;
}

interface VehicleAssignment {
  id: string;
  vehicleId: string;
  date: string;
  employeeName: string;
  previousKm: number;
  currentKm: number;
  image?: string;
  createdAt: string;
}

interface FuelEntry {
  id: string;
  vehicleId: string;
  date: string;
  quantity: number;
  amount: number;
  createdAt: string;
}

export const VehicleManagement: React.FC = () => {
  const { getVehicles, addVehicle } = useSupabaseData();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [assignments, setAssignments] = useState<VehicleAssignment[]>([]);
  const [fuelEntries, setFuelEntries] = useState<FuelEntry[]>([]);
  const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showFuelModal, setShowFuelModal] = useState(false);
  
  const [vehicleForm, setVehicleForm] = useState({
    vehicleType: 'Car' as Vehicle['vehicleType'],
    brand: '',
    model: '',
    numberPlate: ''
  });

  const [assignForm, setAssignForm] = useState({
    vehicleId: '',
    date: '',
    employeeName: '',
    previousKm: '',
    currentKm: '',
    image: ''
  });

  const [fuelForm, setFuelForm] = useState({
    vehicleId: '',
    date: '',
    quantity: '',
    amount: ''
  });

  // Load vehicles from Supabase
  React.useEffect(() => {
    loadVehicles();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      loadVehicles();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const loadVehicles = async () => {
    try {
      const data = await getVehicles();
      if (data) {
        const mappedVehicles = data.map((vehicle: any) => ({
          id: vehicle.id,
          vehicleType: vehicle.vehicle_type,
          brand: vehicle.brand,
          model: vehicle.model,
          numberPlate: vehicle.number_plate,
          createdAt: vehicle.created_at
        }));
        setVehicles(mappedVehicles);
      }
    } catch (error) {
      console.error('Error loading vehicles:', error);
    }
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!vehicleForm.vehicleType || !vehicleForm.brand || !vehicleForm.model || !vehicleForm.numberPlate) return;

    try {
      const vehicleData = {
        vehicleType: vehicleForm.vehicleType,
        brand: vehicleForm.brand,
        model: vehicleForm.model,
        numberPlate: vehicleForm.numberPlate
      };

      await addVehicle(vehicleData);
      await loadVehicles();
    } catch (error) {
      console.error('Error adding vehicle:', error);
      alert('Failed to add vehicle. Please try again.');
    };

    setVehicleForm({
      vehicleType: 'Car',
      brand: '',
      model: '',
      numberPlate: ''
    });
    setShowAddVehicleModal(false);
  };

  const handleAssignVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!assignForm.vehicleId || !assignForm.date || !assignForm.employeeName || 
        !assignForm.previousKm || !assignForm.currentKm) return;

    const assignment: VehicleAssignment = {
      id: Date.now().toString(),
      vehicleId: assignForm.vehicleId,
      date: assignForm.date,
      employeeName: assignForm.employeeName,
      previousKm: parseFloat(assignForm.previousKm),
      currentKm: parseFloat(assignForm.currentKm),
      image: assignForm.image,
      createdAt: new Date().toISOString()
    };

    setAssignments([assignment, ...assignments]);
    setAssignForm({
      vehicleId: '',
      date: '',
      employeeName: '',
      previousKm: '',
      currentKm: '',
      image: ''
    });
    setShowAssignModal(false);
  };

  const handleAddFuelEntry = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!fuelForm.vehicleId || !fuelForm.date || !fuelForm.quantity || !fuelForm.amount) return;

    const entry: FuelEntry = {
      id: Date.now().toString(),
      vehicleId: fuelForm.vehicleId,
      date: fuelForm.date,
      quantity: parseFloat(fuelForm.quantity),
      amount: parseFloat(fuelForm.amount),
      createdAt: new Date().toISOString()
    };

    setFuelEntries([entry, ...fuelEntries]);
    setFuelForm({
      vehicleId: '',
      date: '',
      quantity: '',
      amount: ''
    });
    setShowFuelModal(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAssignForm({ ...assignForm, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const getVehicleIcon = (type: string) => {
    switch (type) {
      case 'Bike':
        return <Bike className="w-8 h-8 text-blue-600" />;
      case 'Car':
        return <Car className="w-8 h-8 text-blue-600" />;
      default:
        return <Car className="w-8 h-8 text-blue-600" />;
    }
  };

  const getVehicleName = (vehicleId: string) => {
    const vehicle = vehicles.find(v => v.id === vehicleId);
    return vehicle ? `${vehicle.brand} ${vehicle.model} (${vehicle.numberPlate})` : 'Unknown Vehicle';
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Vehicle List Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-800">Vehicle List</h2>
                <p className="text-gray-600 text-sm">Manage company vehicles</p>
              </div>
              <button
                onClick={() => setShowAddVehicleModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Vehicle</span>
              </button>
            </div>
          </div>

          <div className="p-6">
            {vehicles.length === 0 ? (
              <div className="text-center py-8">
                <Car className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No vehicles added yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {vehicles.map((vehicle) => (
                  <div key={vehicle.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center space-x-3 mb-3">
                      {getVehicleIcon(vehicle.vehicleType)}
                      <div>
                        <h3 className="font-semibold text-gray-800">{vehicle.brand} {vehicle.model}</h3>
                        <p className="text-sm text-gray-600">{vehicle.numberPlate}</p>
                      </div>
                    </div>
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                      {vehicle.vehicleType}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Assign Vehicle Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">Assign Vehicle</h2>
                  <p className="text-gray-600 text-sm">Track vehicle assignments</p>
                </div>
                <button
                  onClick={() => setShowAssignModal(true)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Assign Vehicle</span>
                </button>
              </div>
            </div>

            <div className="p-6">
              {assignments.length === 0 ? (
                <div className="text-center py-8">
                  <Car className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No assignments yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {assignments.slice(0, 5).map((assignment) => (
                    <div key={assignment.id} className="bg-gray-50 rounded-lg p-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-gray-800">{assignment.employeeName}</p>
                          <p className="text-sm text-gray-600">{getVehicleName(assignment.vehicleId)}</p>
                          <p className="text-xs text-gray-500">
                            {assignment.previousKm} → {assignment.currentKm} km
                          </p>
                        </div>
                        <span className="text-xs text-gray-500">
                          {new Date(assignment.date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Petrol/Diesel Entry Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">Petrol/Diesel Entry</h2>
                  <p className="text-gray-600 text-sm">Track fuel consumption</p>
                </div>
                <button
                  onClick={() => setShowFuelModal(true)}
                  className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Entry</span>
                </button>
              </div>
            </div>

            <div className="p-6">
              {fuelEntries.length === 0 ? (
                <div className="text-center py-8">
                  <Fuel className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No fuel entries yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-2 font-semibold text-gray-700">Date</th>
                        <th className="text-left py-2 font-semibold text-gray-700">Quantity (Ltr)</th>
                        <th className="text-left py-2 font-semibold text-gray-700">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fuelEntries.slice(0, 5).map((entry) => (
                        <tr key={entry.id} className="border-b border-gray-100">
                          <td className="py-2 text-gray-800">
                            {new Date(entry.date).toLocaleDateString()}
                          </td>
                          <td className="py-2 text-gray-800">{entry.quantity}</td>
                          <td className="py-2 text-gray-800">₹{entry.amount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Vehicle Modal */}
      <Modal
        isOpen={showAddVehicleModal}
        onClose={() => {
          setShowAddVehicleModal(false);
          setVehicleForm({
            vehicleType: 'Car',
            brand: '',
            model: '',
            numberPlate: ''
          });
        }}
        title="Add Vehicle"
      >
        <form onSubmit={handleAddVehicle} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Vehicle Type *
            </label>
            <select
              value={vehicleForm.vehicleType}
              onChange={(e) => setVehicleForm({ ...vehicleForm, vehicleType: e.target.value as Vehicle['vehicleType'] })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="Bike">Bike</option>
              <option value="Car">Car</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Brand *
            </label>
            <input
              type="text"
              value={vehicleForm.brand}
              onChange={(e) => setVehicleForm({ ...vehicleForm, brand: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Model *
            </label>
            <input
              type="text"
              value={vehicleForm.model}
              onChange={(e) => setVehicleForm({ ...vehicleForm, model: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Number Plate *
            </label>
            <input
              type="text"
              value={vehicleForm.numberPlate}
              onChange={(e) => setVehicleForm({ ...vehicleForm, numberPlate: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => setShowAddVehicleModal(false)}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Save
            </button>
          </div>
        </form>
      </Modal>

      {/* Assign Vehicle Modal */}
      <Modal
        isOpen={showAssignModal}
        onClose={() => {
          setShowAssignModal(false);
          setAssignForm({
            vehicleId: '',
            date: '',
            employeeName: '',
            previousKm: '',
            currentKm: '',
            image: ''
          });
        }}
        title="Assign Vehicle"
      >
        <form onSubmit={handleAssignVehicle} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Vehicle *
            </label>
            <select
              value={assignForm.vehicleId}
              onChange={(e) => setAssignForm({ ...assignForm, vehicleId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            >
              <option value="">Choose a vehicle...</option>
              {vehicles.map(vehicle => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.brand} {vehicle.model} ({vehicle.numberPlate})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date *
            </label>
            <input
              type="date"
              value={assignForm.date}
              onChange={(e) => setAssignForm({ ...assignForm, date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Employee Name *
            </label>
            <input
              type="text"
              value={assignForm.employeeName}
              onChange={(e) => setAssignForm({ ...assignForm, employeeName: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Previous Km Driven *
              </label>
              <input
                type="number"
                value={assignForm.previousKm}
                onChange={(e) => setAssignForm({ ...assignForm, previousKm: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                min="0"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Km *
              </label>
              <input
                type="number"
                value={assignForm.currentKm}
                onChange={(e) => setAssignForm({ ...assignForm, currentKm: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                min="0"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Image (Optional)
            </label>
            <label className="cursor-pointer bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-2">
              <Upload className="w-4 h-4" />
              <span>Choose File</span>
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleImageUpload}
                className="hidden" 
              />
            </label>
            {assignForm.image && (
              <p className="text-sm text-green-600 mt-1">Image uploaded</p>
            )}
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => setShowAssignModal(false)}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Save
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Fuel Entry Modal */}
      <Modal
        isOpen={showFuelModal}
        onClose={() => {
          setShowFuelModal(false);
          setFuelForm({
            vehicleId: '',
            date: '',
            quantity: '',
            amount: ''
          });
        }}
        title="Add Fuel Entry"
      >
        <form onSubmit={handleAddFuelEntry} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Vehicle *
            </label>
            <select
              value={fuelForm.vehicleId}
              onChange={(e) => setFuelForm({ ...fuelForm, vehicleId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              required
            >
              <option value="">Choose a vehicle...</option>
              {vehicles.map(vehicle => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.brand} {vehicle.model} ({vehicle.numberPlate})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date *
            </label>
            <input
              type="date"
              value={fuelForm.date}
              onChange={(e) => setFuelForm({ ...fuelForm, date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quantity (Ltr) *
            </label>
            <input
              type="number"
              value={fuelForm.quantity}
              onChange={(e) => setFuelForm({ ...fuelForm, quantity: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              min="0"
              step="0.01"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount *
            </label>
            <input
              type="number"
              value={fuelForm.amount}
              onChange={(e) => setFuelForm({ ...fuelForm, amount: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              min="0"
              step="0.01"
              required
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => setShowFuelModal(false)}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
            >
              Save
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};