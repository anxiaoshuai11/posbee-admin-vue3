<template>
    <Modal v-model="visible" size="lg" :title="$t('detailAddress')" @cancel="visible = false" :confirm-text="$t('confirmBtn')" @confirm="handleConfirm">
        <b-row>
            <b-col cols="12">
                <b-form-group :label="$t('detailAddress')" label-for="address">
                    <GmapAutocomplete id="pac-input" @place_changed='setPlace' pac-container="pac-container" />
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

    data() {
        return {
            visible: false,
            center: { lat: 40.71643, lng: -74.00666 },
            address: '',
            currentPlace: '',
            map: null
        };
    },
    computed: {
        google: gmapApi
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                setTimeout(() => {
                    this.initMap()
                }, 50);
            }
            if (!newVal) {
                let pacContainer = document.getElementsByClassName('pac-container')
                Object.values(pacContainer).forEach(el => {
                    el.style.zIndex = '-999'
                })
            }
        }
    },
    mounted() {
        // this.geolocate()

    },
    methods: {
        // geolocate() {
        //     navigator.geolocation.getCurrentPosition(position => {
        //         this.center = {
        //             lat: +position.coords.latitude,
        //             lng: +position.coords.longitude
        //         }
        //     })
        // },
        initMap() {
            const options = {
                fields: ['formatted_address', 'geometry', 'name', 'address_components'],
                strictBounds: false,
                types: ["establisthment", 'geocode', "(cities)"]
            }

            this.$refs.mapRef.$mapPromise.then(map => {
                this.map = map;
                const input = document.getElementById('pac-input')
                input.addEventListener('click', function () {
                    let pacContainer = document.getElementsByClassName('pac-container')
                    Object.values(pacContainer).forEach(el => {
                        el.style.zIndex = '10000'
                    })
                })
                const autocomplete = new this.google.maps.places.Autocomplete(input, options)
                autocomplete.bindTo('bounds', map)

            })

        },
        setPlace(place) {
            this.currentPlace = place
            const marker = new this.google.maps.Marker({
                map: this.map,
                anchorPoint: new this.google.maps.Point(0, -29)
            })
            marker.setVisible(false);

            if (!place.geometry || !place.geometry.location) {
                window.alert("No details available for input: '" + place.name + "'");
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

        },
        handleConfirm() {
            this.$emit('handleConfirm', this.currentPlace)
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