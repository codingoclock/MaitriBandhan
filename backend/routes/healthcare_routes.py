"""
Healthcare Centers Routes
Endpoints for fetching maternal healthcare facilities across India
"""
from fastapi import APIRouter, Query, HTTPException
import json
import os
import logging
from typing import Optional, List
from ..models.schemas import HealthcareCenterResponse, HealthcareCenterList

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/healthcare", tags=["healthcare"])

# Load healthcare centers data
DATA_FILE = os.path.join(os.path.dirname(__file__), '../data/maternal_healthcare_centers.json')

def load_healthcare_data():
    """Load healthcare centers from JSON file"""
    try:
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        logger.error(f"Healthcare data file not found: {DATA_FILE}")
        return []
    except Exception as e:
        logger.error(f"Error loading healthcare data: {str(e)}")
        return []


@router.get("/centers", response_model=HealthcareCenterList)
async def get_healthcare_centers(
    city: Optional[str] = Query(None, description="Filter by city"),
    state: Optional[str] = Query(None, description="Filter by state"),
    type: Optional[str] = Query(None, description="Filter by center type"),
    search: Optional[str] = Query(None, description="Search by name or address"),
    lat: Optional[float] = Query(None, description="User latitude for distance calc"),
    lng: Optional[float] = Query(None, description="User longitude for distance calc"),
    limit: int = Query(100, ge=1, le=500, description="Max results to return"),
):
    """
    Get maternal healthcare centers with filtering and search
    
    Query parameters:
    - city: Filter by city (e.g., "New Delhi")
    - state: Filter by state (e.g., "Delhi")
    - type: Filter by center type (e.g., "Government Hospital", "Private Clinic")
    - search: Search by name or address
    - lat/lng: User location for sorting by distance
    - limit: Maximum results (default: 100, max: 500)
    """
    try:
        centers = load_healthcare_data()
        
        if not centers:
            raise HTTPException(status_code=500, detail="Unable to load healthcare data")
        
        # Apply filters
        filtered_centers = centers
        
        if city:
            filtered_centers = [c for c in filtered_centers if c.get('city', '').lower() == city.lower()]
        
        if state:
            filtered_centers = [c for c in filtered_centers if c.get('state', '').lower() == state.lower()]
        
        if type:
            filtered_centers = [c for c in filtered_centers if c.get('type', '').lower() == type.lower()]
        
        if search:
            search_lower = search.lower()
            filtered_centers = [
                c for c in filtered_centers
                if search_lower in c.get('name', '').lower() or 
                   search_lower in c.get('address', '').lower()
            ]
        
        # Calculate distance if user location provided
        if lat is not None and lng is not None:
            for center in filtered_centers:
                # Simple distance formula (Euclidean approximation)
                center['distance'] = (
                    ((center['lat'] - lat) ** 2 + (center['lng'] - lng) ** 2) ** 0.5
                ) * 111  # Rough conversion to km
            # Sort by distance
            filtered_centers.sort(key=lambda x: x.get('distance', float('inf')))
        
        # Apply limit
        filtered_centers = filtered_centers[:limit]
        
        # Convert to response model
        centers_response = [HealthcareCenterResponse(**c) for c in filtered_centers]
        
        return HealthcareCenterList(
            centers=centers_response,
            total=len(centers_response),
            city=city,
            state=state,
            filters_applied={
                'city': city,
                'state': state,
                'type': type,
                'search': search,
                'limit': limit
            }
        )
    
    except Exception as e:
        logger.error(f"Error fetching healthcare centers: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching healthcare centers: {str(e)}")


@router.get("/centers/nearby", response_model=HealthcareCenterList)
async def get_nearby_centers(
    lat: float = Query(..., description="User latitude"),
    lng: float = Query(..., description="User longitude"),
    radius_km: float = Query(10, ge=1, le=100, description="Search radius in km"),
    limit: int = Query(20, ge=1, le=100, description="Max results"),
):
    """
    Find healthcare centers near a given location within a radius
    
    Query parameters:
    - lat: User latitude (required)
    - lng: User longitude (required)
    - radius_km: Search radius in kilometers (default: 10)
    - limit: Maximum results (default: 20)
    """
    try:
        centers = load_healthcare_data()
        
        if not centers:
            raise HTTPException(status_code=500, detail="Unable to load healthcare data")
        
        # Calculate distances
        for center in centers:
            center['distance'] = (
                ((center['lat'] - lat) ** 2 + (center['lng'] - lng) ** 2) ** 0.5
            ) * 111  # Rough conversion to km
        
        # Filter by radius
        nearby = [c for c in centers if c.get('distance', float('inf')) <= radius_km]
        
        # Sort by distance
        nearby.sort(key=lambda x: x.get('distance', float('inf')))
        
        # Apply limit
        nearby = nearby[:limit]
        
        centers_response = [HealthcareCenterResponse(**c) for c in nearby]
        
        return HealthcareCenterList(
            centers=centers_response,
            total=len(centers_response),
            filters_applied={
                'radius_km': radius_km,
                'limit': limit,
                'user_location': f"({lat}, {lng})"
            }
        )
    
    except Exception as e:
        logger.error(f"Error fetching nearby centers: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching nearby centers: {str(e)}")


@router.get("/centers/search", response_model=HealthcareCenterList)
async def search_centers(
    q: str = Query(..., min_length=2, description="Search query - name or address"),
    limit: int = Query(50, ge=1, le=200, description="Max results"),
):
    """
    Search healthcare centers by name or address
    
    Query parameters:
    - q: Search query (minimum 2 characters)
    - limit: Maximum results (default: 50)
    """
    try:
        centers = load_healthcare_data()
        
        if not centers:
            raise HTTPException(status_code=500, detail="Unable to load healthcare data")
        
        q_lower = q.lower()
        
        # Search in name and address
        results = [
            c for c in centers
            if q_lower in c.get('name', '').lower() or 
               q_lower in c.get('address', '').lower() or
               q_lower in c.get('specialization', '').lower()
        ]
        
        results = results[:limit]
        centers_response = [HealthcareCenterResponse(**c) for c in results]
        
        return HealthcareCenterList(
            centers=centers_response,
            total=len(centers_response),
            filters_applied={'search_query': q, 'limit': limit}
        )
    
    except Exception as e:
        logger.error(f"Error searching centers: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error searching centers: {str(e)}")


@router.get("/stats")
async def get_healthcare_stats():
    """
    Get statistics about available healthcare centers
    
    Returns:
    - Total centers count
    - Count by type
    - Count by state
    - States with most facilities
    """
    try:
        centers = load_healthcare_data()
        
        if not centers:
            raise HTTPException(status_code=500, detail="Unable to load healthcare data")
        
        # Count by type
        type_counts = {}
        for center in centers:
            center_type = center.get('type', 'Unknown')
            type_counts[center_type] = type_counts.get(center_type, 0) + 1
        
        # Count by state
        state_counts = {}
        for center in centers:
            state = center.get('state', 'Unknown')
            state_counts[state] = state_counts.get(state, 0) + 1
        
        # Count by city
        city_counts = {}
        for center in centers:
            city = center.get('city', 'Unknown')
            city_counts[city] = city_counts.get(city, 0) + 1
        
        return {
            'total_centers': len(centers),
            'by_type': type_counts,
            'by_state': state_counts,
            'by_city': city_counts,
            'states_covered': len(state_counts),
            'cities_covered': len(city_counts),
        }
    
    except Exception as e:
        logger.error(f"Error fetching healthcare stats: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching healthcare stats: {str(e)}")
