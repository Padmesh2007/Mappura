import { useState, useCallback, useEffect } from "react";
import { GoogleMap, LoadScript, Marker, InfoWindow } from "@react-google-maps/api";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Claim } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

const mapContainerStyle = {
  width: '100%',
  height: '500px'
};

const center = {
  lat: 12.9716,
  lng: 77.5946
};

const mapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  streetViewControl: false,
  mapTypeControl: true,
  fullscreenControl: true,
};

const libraries: ("places" | "geometry" | "drawing" | "visualization")[] = ["places"];

export default function MapGoogle() {
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [mapType, setMapType] = useState("roadmap");
  const [searchValue, setSearchValue] = useState("");
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [realTimeUpdates, setRealTimeUpdates] = useState(true);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: claimsData, isLoading } = useQuery<{ claims: Claim[] }>({
    queryKey: ['/api/claims'],
  });

  const claims = claimsData?.claims || [];

  const onLoad = useCallback((map: google.maps.Map) => {
    setMap(map);
  }, []);

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  // Real-time location tracking
  useEffect(() => {
    if (!realTimeUpdates) return;
    
    const watchLocation = () => {
      if (navigator.geolocation) {
        const watchId = navigator.geolocation.watchPosition(
          (position) => {
            const newLocation = {
              lat: position.coords.latitude,
              lng: position.coords.longitude
            };
            setUserLocation(newLocation);
            
            if (map && !selectedClaim) {
              map.panTo(newLocation);
            }
          },
          (error) => {
            console.warn('Geolocation error:', error);
          },
          {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 30000
          }
        );
        
        return () => navigator.geolocation.clearWatch(watchId);
      }
    };
    
    const cleanup = watchLocation();
    return cleanup;
  }, [map, realTimeUpdates, selectedClaim]);

  // Real-time claims updates  
  useEffect(() => {
    if (!realTimeUpdates) return;
    
    const interval = setInterval(() => {
      // Refetch claims data every 30 seconds for real-time updates
      claimsData && window.location.pathname.includes('map') && queryClient.invalidateQueries({ queryKey: ['/api/claims'] });
    }, 30000);
    
    return () => clearInterval(interval);
  }, [realTimeUpdates]);

  const getCurrentLocation = () => {
    setIsLoadingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(location);
          if (map) {
            map.panTo(location);
            map.setZoom(15);
          }
          setIsLoadingLocation(false);
          toast({
            title: "Location found",
            description: "Your current location has been marked on the map.",
          });
        },
        (error) => {
          setIsLoadingLocation(false);
          toast({
            title: "Location error",
            description: "Unable to get your current location. Please check permissions.",
            variant: "destructive",
          });
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    } else {
      setIsLoadingLocation(false);
      toast({
        title: "Geolocation not supported",
        description: "Your browser doesn't support geolocation.",
        variant: "destructive",
      });
    }
  };

  const toggleMapType = () => {
    const newMapType = mapType === "roadmap" ? "satellite" : "roadmap";
    setMapType(newMapType);
    if (map) {
      map.setMapTypeId(newMapType as google.maps.MapTypeId);
    }
  };

  const handleSearch = () => {
    if (!searchValue.trim() || !map) return;

    if (typeof google !== 'undefined' && google.maps && google.maps.Geocoder) {
      const geocoder = new google.maps.Geocoder();
      geocoder.geocode({ address: searchValue }, (results, status) => {
        if (status === 'OK' && results?.[0]) {
          const location = results[0].geometry.location;
          map.setCenter(location);
          map.setZoom(15);
          toast({
            title: "Location found",
            description: `Found: ${results[0].formatted_address}`,
          });
        } else {
          toast({
            title: "Location not found",
            description: "Please try a different search term.",
            variant: "destructive",
          });
        }
      });
    } else {
      // Handle case when Google Maps API is not available
      toast({
        title: "Search unavailable",
        description: "Map search requires Google Maps API key configuration.",
        variant: "destructive",
      });
    }
  };

  const getMarkerColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'verified': return '#10B981'; // green
      case 'pending': return '#F59E0B'; // yellow
      case 'rejected': return '#EF4444'; // red
      default: return '#6366F1'; // blue
    }
  };

  const getMarkerIcon = (status: string) => {
    const color = getMarkerColor(status);
    return {
      path: google.maps.SymbolPath.CIRCLE,
      fillColor: color,
      fillOpacity: 0.8,
      strokeColor: '#FFFFFF',
      strokeWeight: 2,
      scale: 8,
    };
  };

  if (isLoading) {
    return (
      <div className="p-6 animate-fade-in-up" data-testid="map-loading">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <i className="fas fa-spinner fa-spin text-3xl text-primary mb-4" />
            <p className="text-muted-foreground">Loading map data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 animate-fade-in-up" data-testid="map-section">
      <div className="space-y-6">
        
        {/* Map Controls */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between flex-wrap gap-4"
        >
          <div className="flex items-center space-x-4 flex-wrap">
            <Button 
              onClick={toggleMapType}
              className="hover-lift ripple flex items-center space-x-2"
              data-testid="button-satellite-view"
            >
              <i className="fas fa-satellite" />
              <span>{mapType === "satellite" ? 'Map View' : 'Satellite View'}</span>
            </Button>
            
            <Button 
              onClick={getCurrentLocation}
              disabled={isLoadingLocation}
              className="hover-lift ripple flex items-center space-x-2"
              data-testid="button-current-location"
            >
              {isLoadingLocation ? (
                <i className="fas fa-spinner fa-spin" />
              ) : (
                <i className="fas fa-location-arrow" />
              )}
              <span>My Location</span>
            </Button>
            
            <Button 
              onClick={() => setRealTimeUpdates(!realTimeUpdates)}
              variant={realTimeUpdates ? "default" : "outline"}
              className="hover-lift ripple flex items-center space-x-2"
              data-testid="button-real-time"
            >
              <i className={`fas ${realTimeUpdates ? 'fa-pause' : 'fa-play'}`} />
              <span>{realTimeUpdates ? 'Stop' : 'Start'} Live Updates</span>
            </Button>
            <Button 
              variant="secondary"
              className="hover-lift ripple flex items-center space-x-2"
              onClick={() => {
                if (map) {
                  const bounds = new google.maps.LatLngBounds();
                  claims.forEach(claim => {
                    bounds.extend({ lat: claim.latitude, lng: claim.longitude });
                  });
                  if (!bounds.isEmpty()) {
                    map.fitBounds(bounds);
                  }
                }
              }}
              data-testid="button-show-all-claims"
            >
              <i className="fas fa-eye" />
              <span>Show All Claims</span>
            </Button>
          </div>
          <div className="flex items-center space-x-2">
            <Input
              type="text"
              placeholder="Search location..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="w-64"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              data-testid="input-search-location"
            />
            <Button 
              onClick={handleSearch}
              className="hover-lift"
              data-testid="button-search"
            >
              <i className="fas fa-search" />
            </Button>
          </div>
        </motion.div>

        {/* Map Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="overflow-hidden shadow-lg border-border relative">
            <LoadScript 
              googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "demo-key"}
              libraries={libraries}
              onLoad={() => console.log('Google Maps script loaded')}
              onError={(error) => console.error('Google Maps script error:', error)}
            >
              <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={center}
                zoom={10}
                onLoad={onLoad}
                onUnmount={onUnmount}
                options={{
                  ...mapOptions,
                  mapTypeId: mapType as google.maps.MapTypeId,
                }}
              >
                {/* User's current location marker */}
                {userLocation && (
                  <Marker
                    position={userLocation}
                    icon={{
                      path: google.maps.SymbolPath.CIRCLE,
                      fillColor: '#4285F4',
                      fillOpacity: 1,
                      strokeColor: '#FFFFFF',
                      strokeWeight: 3,
                      scale: 10,
                    }}
                    title="Your Location"
                    animation={google.maps.Animation.BOUNCE}
                  />
                )}

                {/* Claims markers with real-time updates */}
                {claims.map((claim) => {
                  const isRecent = new Date().getTime() - new Date(claim.createdAt).getTime() < 300000; // 5 minutes
                  return (
                    <Marker
                      key={claim.id}
                      position={{ lat: claim.latitude, lng: claim.longitude }}
                      onClick={() => setSelectedClaim(claim)}
                      icon={typeof google !== 'undefined' ? getMarkerIcon(claim.status) : undefined}
                      animation={isRecent && typeof google !== 'undefined' ? google.maps.Animation.BOUNCE : undefined}
                      title={`${claim.holderName} - ${claim.status}`}
                    />
                  );
                })}

                {selectedClaim && (
                  <InfoWindow
                    position={{ lat: selectedClaim.latitude, lng: selectedClaim.longitude }}
                    onCloseClick={() => setSelectedClaim(null)}
                  >
                    <motion.div 
                      className="p-2 min-w-[200px]"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      data-testid="claim-info-window"
                    >
                      <h4 className="font-medium text-foreground mb-2">Claim Details</h4>
                      <div className="space-y-1 text-sm">
                        <div>
                          <span className="text-muted-foreground">Holder:</span>
                          <span className="ml-2 text-foreground">{selectedClaim.holderName}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Area:</span>
                          <span className="ml-2 text-foreground">{selectedClaim.area || 'Not specified'}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Status:</span>
                          <Badge 
                            className={`ml-2 status-${selectedClaim.status.toLowerCase()}`}
                            variant="secondary"
                          >
                            {selectedClaim.status}
                          </Badge>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Date:</span>
                          <span className="ml-2 text-foreground">
                            {new Date(selectedClaim.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Coordinates:</span>
                          <span className="ml-2 text-foreground text-xs">
                            {selectedClaim.latitude.toFixed(4)}°N, {selectedClaim.longitude.toFixed(4)}°E
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  </InfoWindow>
                )}
              </GoogleMap>
            </LoadScript>
          </Card>
        </motion.div>

        {/* Claims Summary */}
        <AnimatePresence>
          {claims.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-4 gap-4"
            >
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-foreground">{claims.length}</div>
                  <div className="text-sm text-muted-foreground">Total Claims</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {claims.filter(c => c.status === 'verified').length}
                  </div>
                  <div className="text-sm text-muted-foreground">Verified</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-600">
                    {claims.filter(c => c.status === 'pending').length}
                  </div>
                  <div className="text-sm text-muted-foreground">Pending</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {claims.filter(c => c.status === 'rejected').length}
                  </div>
                  <div className="text-sm text-muted-foreground">Rejected</div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
