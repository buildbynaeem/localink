import { useState, useEffect } from 'react';
import { MapPin, ChevronDown, Check, Globe, Clock } from 'lucide-react';

const PincodeSelector = ({ currentPincode, onPincodeChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [recentPincodes, setRecentPincodes] = useState([]);
  const [activePincodes, setActivePincodes] = useState([]);

  // Common pincodes for Mumbai area
  const commonPincodes = [
    { code: '400001', area: 'Fort' },
    { code: '400002', area: 'Kalbadevi' },
    { code: '400003', area: 'Masjid Bunder' },
    { code: '400004', area: 'Girgaon' },
    { code: '400005', area: 'Colaba' },
    { code: '400006', area: 'Malabar Hill' },
    { code: '400007', area: 'Grant Road' },
    { code: '400008', area: 'Mumbai Central' },
    { code: '400009', area: 'Mazagaon' },
    { code: '400010', area: 'Tardeo' },
    { code: '400011', area: 'Jacob Circle' },
    { code: '400012', area: 'Lalbaug' },
    { code: '400013', area: 'Delisle Road' },
    { code: '400014', area: 'Dadar' },
    { code: '400015', area: 'Sewri' },
    { code: '400016', area: 'Mahim' },
    { code: '400017', area: 'Dharavi' },
    { code: '400018', area: 'Worli' },
    { code: '400019', area: 'Matunga' },
    { code: '400020', area: 'Churchgate' },
    { code: '400021', area: 'Nariman Point' },
    { code: '400022', area: 'Sion' },
    { code: '400024', area: 'Kurla' },
    { code: '400025', area: 'Prabhadevi' },
    { code: '400026', area: 'Bandra West' },
    { code: '400027', area: 'Bandra East' },
    { code: '400028', area: 'Dadar East' },
    { code: '400029', area: 'Santacruz East' },
    { code: '400030', area: 'Naigaon' },
    { code: '400034', area: 'Khar West' },
    { code: '400049', area: 'Santacruz West' },
    { code: '400050', area: 'Bandra West' },
    { code: '400051', area: 'Khar East' },
    { code: '400052', area: 'Santacruz West' },
    { code: '400053', area: 'Andheri East' },
    { code: '400054', area: 'Vile Parle East' },
    { code: '400055', area: 'Andheri West' },
    { code: '400056', area: 'Vile Parle West' },
    { code: '400057', area: 'Vile Parle East' },
    { code: '400058', area: 'Andheri East' },
    { code: '400059', area: 'Andheri West' },
    { code: '400060', area: 'Jogeshwari East' },
    { code: '400061', area: 'Malad West' },
    { code: '400062', area: 'Jogeshwari West' },
    { code: '400063', area: 'Malad East' },
    { code: '400064', area: 'Malad West' },
    { code: '400065', area: 'Goregaon East' },
    { code: '400066', area: 'Borivali East' },
    { code: '400067', area: 'Kandivali East' },
    { code: '400068', area: 'Powai' },
    { code: '400069', area: 'Andheri East' },
    { code: '400070', area: 'Versova' },
    { code: '400071', area: 'Parle East' },
    { code: '400072', area: 'Juhu' },
    { code: '400074', area: 'Santacruz West' },
    { code: '400075', area: 'Borivali West' },
    { code: '400076', area: 'Goregaon West' },
    { code: '400077', area: 'Kandivali West' },
    { code: '400078', area: 'Ghatkopar East' },
    { code: '400079', area: 'Chembur' }
  ];

  // Load recent pincodes and active pincodes on component mount
  useEffect(() => {
    // Load recent pincodes from localStorage
    const stored = localStorage.getItem('recentPincodes');
    if (stored) {
      setRecentPincodes(JSON.parse(stored));
    }

    // Load active pincodes (pincodes that have posts)
    const loadActivePincodes = async () => {
      try {
        const { dbUtils } = await import('../utils/database');
        const active = await dbUtils.getActivePincodes();
        setActivePincodes(active);
      } catch (error) {
        console.error('Error loading active pincodes:', error);
      }
    };

    loadActivePincodes();
  }, []);

  const getCurrentAreaName = () => {
    if (currentPincode === 'all') {
      return 'All Areas';
    }
    const found = commonPincodes.find(p => p.code === currentPincode);
    return found ? found.area : 'Unknown Area';
  };

  const handlePincodeSelect = (pincode) => {
    onPincodeChange(pincode);
    setIsOpen(false);

    // Save to recent pincodes (only if it's not 'all')
    if (pincode !== 'all') {
      const updatedRecent = [pincode, ...recentPincodes.filter(p => p !== pincode)].slice(0, 5);
      setRecentPincodes(updatedRecent);
      localStorage.setItem('recentPincodes', JSON.stringify(updatedRecent));
    }
  };



  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
      >
        <MapPin className="w-4 h-4 text-blue-600" />
        <div className="text-left">
          <div className="text-sm font-medium text-gray-900">{currentPincode}</div>
          <div className="text-xs text-gray-500">{getCurrentAreaName()}</div>
        </div>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-96 overflow-hidden">
          <div className="p-3 border-b border-gray-100">
            <h3 className="text-sm font-medium text-gray-900">Select Area</h3>
            <p className="text-xs text-gray-500 mt-1">Choose your area to see local posts or explore all areas</p>
          </div>
          
          <div className="max-h-64 overflow-y-auto">
            {/* All Areas Option */}
            <button
              onClick={() => handlePincodeSelect('all')}
              className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center justify-between group border-b border-gray-100"
            >
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-600" />
                <div>
                  <div className="text-sm font-medium text-gray-900">All Areas</div>
                  <div className="text-xs text-gray-500">See posts from all locations</div>
                </div>
              </div>
              {currentPincode === 'all' && (
                <Check className="w-4 h-4 text-blue-600" />
              )}
            </button>

            {/* Recent Pincodes */}
            {recentPincodes.length > 0 && (
              <>
                <div className="px-3 py-2 bg-gray-50 border-b border-gray-100">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-gray-400" />
                    <span className="text-xs font-medium text-gray-600">Recent</span>
                  </div>
                </div>
                {recentPincodes.map((pincode) => {
                  const pincodeData = commonPincodes.find(p => p.code === pincode);
                  return (
                    <button
                      key={`recent-${pincode}`}
                      onClick={() => handlePincodeSelect(pincode)}
                      className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center justify-between group"
                    >
                      <div>
                        <div className="text-sm font-medium text-gray-900">{pincode}</div>
                        <div className="text-xs text-gray-500">{pincodeData?.area || 'Unknown Area'}</div>
                      </div>
                      {currentPincode === pincode && (
                        <Check className="w-4 h-4 text-blue-600" />
                      )}
                    </button>
                  );
                })}
              </>
            )}

            {/* Active Pincodes (with posts) */}
            {activePincodes.length > 0 && (
              <>
                <div className="px-3 py-2 bg-gray-50 border-b border-gray-100">
                  <span className="text-xs font-medium text-gray-600">Areas with Posts</span>
                </div>
                {activePincodes
                  .filter(pincode => !recentPincodes.includes(pincode)) // Don't duplicate recent ones
                  .map((pincode) => {
                    const pincodeData = commonPincodes.find(p => p.code === pincode);
                    return (
                      <button
                        key={`active-${pincode}`}
                        onClick={() => handlePincodeSelect(pincode)}
                        className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center justify-between group"
                      >
                        <div>
                          <div className="text-sm font-medium text-gray-900">{pincode}</div>
                          <div className="text-xs text-gray-500">{pincodeData?.area || 'Unknown Area'}</div>
                        </div>
                        {currentPincode === pincode && (
                          <Check className="w-4 h-4 text-blue-600" />
                        )}
                      </button>
                    );
                  })}
              </>
            )}

            {/* All Common Pincodes */}
            <div className="px-3 py-2 bg-gray-50 border-b border-gray-100">
              <span className="text-xs font-medium text-gray-600">All Mumbai Areas</span>
            </div>
            {commonPincodes
              .filter(pincode => !recentPincodes.includes(pincode.code) && !activePincodes.includes(pincode.code))
              .map((pincode) => (
                <button
                  key={pincode.code}
                  onClick={() => handlePincodeSelect(pincode.code)}
                  className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center justify-between group"
                >
                  <div>
                    <div className="text-sm font-medium text-gray-900">{pincode.code}</div>
                    <div className="text-xs text-gray-500">{pincode.area}</div>
                  </div>
                  {currentPincode === pincode.code && (
                    <Check className="w-4 h-4 text-blue-600" />
                  )}
                </button>
              ))}
          </div>


        </div>
      )}

      {isOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

export default PincodeSelector;