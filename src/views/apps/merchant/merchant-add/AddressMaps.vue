<template>
    <Modal v-model="visible" size="lg" :title="$t('detailAddress')" @cancel="visible = false"
        :confirm-text="$t('confirmBtn')" @confirm="handleConfirm">
        <b-row>
            <b-col cols="12">
                <b-form-group :label="$t('detailAddress')" label-for="address">
                    <GmapAutocomplete id="pac-input" @place_changed='setPlace' v-model="merAddress"
                        pac-container="pac-container" @keyup.enter="onKeyup" :placeholder="$t('enterAddress')" />
                </b-form-group>
            </b-col>
        </b-row>
        <b-row>
            <b-col cols="12">
                <GmapMap id="map" :center="center" :zoom="14" ref="mapRef" :options="{ mapTypeControl: false }">
                    <GmapMarker :position="center"></GmapMarker>
                </GmapMap>
            </b-col>
        </b-row>

    </Modal>
</template>
<script>
import { gmapApi } from 'vue2-google-maps'

export default {
    props: {
        address: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            visible: false,
            center: { lat: 40.71643, lng: -74.00666 },
            currentPlace: '',
            map: null
        };
    },
    computed: {
        google: gmapApi,
        merAddress:{
            get(){
                return this.address
            },
            set(v){}
        }
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                setTimeout(() => {
                    this.initMap()
                    if (this.address) {
                        this.getGeocoder()
                    }
                }, 50);

            }
            if (!newVal) {
                let pacContainer = document.getElementsByClassName('pac-container')
                Object.values(pacContainer).forEach(el => {
                    el.style.zIndex = '-999'
                    el.style.display = 'none'
                })
                Object.assign(this.$data, this.$options.data())
            }
        }
    },
    mounted() {


    },
    methods: {
        initMap() {
            const options = {
                fields: ['formatted_address', 'geometry', 'name', 'address_components'],
                strictBounds: false,
                types: ["establisthment", 'geocode', "(cities)"]
            }
            this.$refs.mapRef.$mapPromise.then(map => {
                this.map = map;
                const input = document.getElementById('pac-input')
                setTimeout(() => {
                    input.addEventListener('input', function () {
                        let pacContainer = document.getElementsByClassName('pac-container pac-logo')
                        Object.values(pacContainer).forEach(el => {
                            el.textContent === "" ? '' : el.style.zIndex = '10000'
                        })

                    })
                }, 10);
                const searchBox = new this.google.maps.places.SearchBox(input)
                searchBox.addListener('places_changed', () => {
                    const places = searchBox.getPlaces();
                    console.log(places, '0000000000000');
                    if (places.length == 0) {
                        return;
                    }
                    this.currentPlace = places[0]
                    const marker = new this.google.maps.Marker({
                        map: this.map,
                        anchorPoint: new this.google.maps.Point(0, -29)
                    })
                    marker.setVisible(false);

                    places.forEach((place) => {
                        if (!place.geometry || !place.geometry.location) {
                            console.log("Returned place contains no geometry");
                            return;
                        }

                        if (place.geometry.viewport) {
                            this.map.fitBounds(JSON.parse(JSON.stringify(place.geometry.viewport)));
                        } else {
                            this.map.setCenter(JSON.parse(JSON.stringify(place.geometry.location)));
                            this.map.setZoom(17);
                        }
                        marker.setPosition(JSON.parse(JSON.stringify(place.geometry.location)));
                        marker.setVisible(true);
                    });

                })

            })

        },
        setPlace(place) {
            this.currentPlace = place
        },
        getGeocoder() {
            let geocoder = new this.google.maps.Geocoder()
            geocoder.geocode({ address: this.address }).then((response, status) => {
                if (response) {
                    const marker = new this.google.maps.Marker({
                        map: this.map,
                        anchorPoint: new this.google.maps.Point(0, -29)
                    })
                    marker.setVisible(false);
                    this.map.setCenter(JSON.parse(JSON.stringify(response.results[0].geometry.location)));
                    this.map.setZoom(17);
                    marker.setPosition(JSON.parse(JSON.stringify(response.results[0].geometry.location)));
                    marker.setVisible(true);
                }
            })
        },
        handleConfirm() {
            let input = document.getElementById('pac-input')
            this.currentPlace = this.currentPlace ? this.currentPlace : input.value
            this.$emit('handleConfirm', this.currentPlace)
        },
        onKeyup(val) {
            this.initMap()
        }
    }
}


</script>
<style lang="scss" scoped>
#map {
    width: 100%;
    height: 30rem;
}

#pac-input {
    width: 100%;
    height: 3rem;
    outline: #0a0;
}


.pac-container {
    z-index: 10000 !important;
    border: 10px solid #0a0 !important;
}

::v-deep .pac-logo {
    z-index: 10000 !important;
    border: 10px solid #0a0 !important;
}
</style>