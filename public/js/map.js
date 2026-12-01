
    const map = new mapboxgl.Map({
        accessToken: maptoken,
    container: 'map', // container ID
    center: coordinates, // starting position [lng, lat]. Note that lat must be set between -90 and 90
    zoom: 9 // starting zoom
                });

    map.addControl(new mapboxgl.NavigationControl());
    map.scrollZoom.disable();

                map.on('style.load', () => {
        map.setFog({}); // Set the default atmosphere style
                });


const marker1 = new mapboxgl.Marker()
        .setLngLat(coordinates)
        .setPopup(new mapboxgl.Popup().setHTML("<h6>This is the  exact location</h6>"))
        .addTo(map);