<template>
    <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28">
        <validation-observer #default="{ invalid }">
            <LineTitle :title="$t('liftPrice')"></LineTitle>
            <validation-provider #default="{ errors }" name="minOrderAmount" rules="">
                <!-- 起送价 -->
                <b-input-group prepend="$" class="input-group-merge w-220 mt-2">
                    <b-form-input type="text" v-model="minOrderAmount" onkeyup="value = value.replace(/[^\d.]/g, '')"
                        @keydown="(e) => handleInput(e)" @focus="unPriceFormat" @blur="priceFormat" />
                </b-input-group>
                <small class="text-danger">{{ errors[0] }}</small>
            </validation-provider>
            <LineTitle :title="$t('maxRange')" class="mt-2"></LineTitle>
            <validation-provider #default="{ errors }" name="maxDeliveryRange" rules="">
                <!-- 配送范围最大距离 -->
                <b-input-group append="miles" class="input-group-merge w-220 mt-2">
                    <b-form-input type="text" v-model="maxDeliveryRange" onkeyup="value = value.replace(/[^\d.]/g, '')"  @keydown="(e) => handleKeydown(e)" />
                </b-input-group>
                <small class="text-danger">{{ errors[0] }}</small>
            </validation-provider>
            <LineTitle :title="$t('deliverArea')" class="mt-2"></LineTitle>
            <div class="d-flex justify-content-start align-content-center flex-wrap">
                <div class="w-560 mt-2">
                    <GmapMap id="map" :center="center" :zoom="zoom">
                        <GmapMarker :position="center"></GmapMarker>
                        <GmapCircle :center="center" :radius="radius" :options="circleOptions"></GmapCircle>
                    </GmapMap>
                </div>
                <div class="mt-2 ml-8 rangewrap p-lg-20 p-md-24 p-sm-20 p-xs-20">
                    <div class="d-sm-flex align-items-center justify-content-between">
                        <div class="d-flex align-items-center">
                            <div class="color333 font-weight-bolder">{{ $t('deliverArea') }}({{ deliveryOptionDTOList.length
                            }})</div>
                        </div>
                        <div class="mt-xs-12 ml-16 ml-xs-0">
                            <b-button class="w-120 mt-xs-12" @click="addModalOpen" variant="primary">{{ $t('add')
                            }}</b-button>
                        </div>
                    </div>
                    <div class="mt-1">
                        <!-- 配送范围 -->
                        <div v-for="(item, index) in deliveryOptionDTOList" :key="index">
                            <ScopeItem :item="item" :index="index" @editBtn="editScopeItem" @deleteBtn="deleteSopeItem">
                            </ScopeItem>
                        </div>
                    </div>
                </div>
            </div>
            <b-button class="w-94 mt-2" :disabled="invalid" variant="primary" @click="saveIntervalBtn">{{ $t('save')
            }}</b-button>
        </validation-observer>
        <!-- dialog -->
        <AddRangeModal ref="AddRangeModal" :isEdit="isEdit" @addNewRange="addNewRange" @editRange="editRange" :list="list"
            :itemIndex="itemIndex" :center.sync="center">
        </AddRangeModal>

    </div>
</template>
<script>
import {
    delivery_post,
    delivery_get,
    update_single_delivery_option,
    delete_delivery_option
} from '@/api/modules/order'
import { mapState } from 'vuex'
import { gmapApi } from 'vue2-google-maps'
import ScopeItem from "./ScopeItem.vue"
import { positiveIntegerFractionalPart } from '@/utils/validators'

import AddRangeModal from './AddDeliveryRangeModal.vue'

export default {
    components: {
        ScopeItem,
        AddRangeModal
    },
    data() {
        return {
            map: '',

            //起送价
            minOrderAmount: null,
            //最大配送范围
            maxDeliveryRange: null,
            //配送范围list
            deliveryOptionDTOList: [],

            center: { lat: 45.508, lng: -73.587 },
            zoom: 12,
            radius: 0,
            circleOptions: {
                strokeColor: '#25b2ee',
                strokeOpactiy: 0.9,
                strokeWeight: 2,
                fillColor: '#25b2ee',
                fillOpactiy: 0.2,

            },
            isEdit: false,
            list: {},
            itemIndex: ''

        }
    },
    computed: {
        ...mapState('user', ['userInfo', 'merchantDetail']),
        google: gmapApi,
    },
    created() {
        this.getDeliver()
    },
    mounted() {
        setTimeout(() => {
            this.initMap()
        }, 1500)

    },
    methods: {
        handleInput(e) {
            positiveIntegerFractionalPart(e, this.minOrderAmount)

            setTimeout(() => {
                const reg = /^\d{1,6}(\.\d{1,2})?$/

                let price = this.minOrderAmount + ''
                if (!reg.test(price)) {
                    this.minOrderAmount = this.minOrderAmount.slice(0, 6);
                }
            }, 0)

        },
        handleKeydown(e){
            positiveIntegerFractionalPart(e, this.maxDeliveryRange)

            setTimeout(() => {
                const reg = /^\d{1,6}(\.\d{1,2})?$/

                let area = this.maxDeliveryRange + ''
                if (!reg.test(area)) {
                    this.maxDeliveryRange = this.maxDeliveryRange.slice(0, 6);
                }
            }, 0)
        },
        unPriceFormat() {
            let str = String(this.minOrderAmount)
            if (str.includes(',')) {
                this.minOrderAmount = str.replace(/,/g, '')
            }
        },
        priceFormat() {
            let num1 = '', num2 = ''
            let val = String(this.minOrderAmount)

            if (val && val.includes('.')) {
                num1 = val.split('.')[0]
                num2 = '.' + val.split('.')[1]
            } else if (val) {
                num1 = val
                num2 = ''
            }
            num1 = num1.replace(/(?=\B(\d{3})+$)/g, ',')
            this.minOrderAmount = num1 + num2
        },

        //地图初始化
        initMap() {
            let { address } = this.merchantDetail
          
            let geocoder = new this.google.maps.Geocoder()
            geocoder.geocode({ address }).then((response, status) => {
                if (response) {
                    this.center = {
                        lat: response.results[0].geometry.location.lat(),
                        lng: response.results[0].geometry.location.lng()
                    }
                    this.$emit('update:cneter', this.center)
                    this.$nextTick(() => {
                        this.radius = this.maxDeliveryRange ? parseFloat((this.maxDeliveryRange * 1600).toFixed(2)) : 1000
                    })
                }
            })



        },

        //获取数据
        getDeliver() {
            let params = {
                merchantId: this.userInfo.merchantId
            }
            delivery_get(params).then(res => {
                this.maxDeliveryRange = res.maxDelivery
                this.minOrderAmount = Number(res.minOrderAmount) / 100
                this.deliveryOptionDTOList = res.deliveryOptionVOList
                this.deliveryOptionDTOList.map(item => {
                    item.deliveryFee = item.deliveryFee / 100
                })
            })
        },
        //保存
        saveIntervalBtn() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let price = String(this.minOrderAmount).includes(',') ? this.minOrderAmount.replace(/,/g, '') : this.minOrderAmount
            let rangeOptions = JSON.parse(JSON.stringify(this.deliveryOptionDTOList))
            rangeOptions.map(item => {
                item.deliveryFee = item.deliveryFee * 100
            })
            let data = {
                merchantId: this.userInfo.merchantId,
                maxDeliveryRange: Number(this.maxDeliveryRange),
                deliveryOptionDTOList: rangeOptions,
                minOrderAmount: Number(price) * 100
            }
            delivery_post(data).then(res => {
                this.$message.success()
            })
        },
        // 打开modal
        addModalOpen() {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.isEdit = false
            this.$refs.AddRangeModal.visible = true;
            this.$refs.AddRangeModal.resetForm()
        },
        addNewRange(data) {
            this.deliveryOptionDTOList.push(data)
        },
        editRange(data, index) {
         
            if (data.optionId) { // update
                let params = {
                    ...data,
                    deliveryFee: data.deliveryFee * 100
                }
                update_single_delivery_option(params).then(res => {
                    this.$message.success()
                })
            }
            this.$set(this.deliveryOptionDTOList, index, data)
            console.log(data, index, '=========单个确定');
        },

        //删除单个外卖范围
        deleteSopeItem(val, index) {
            let data = {
                merchantId: this.userInfo.merchantId,
                optionId: val.optionId
            }
            if (val.optionId) {
                delete_delivery_option(data).then(res => {
                    this.$message.success()
                })
            }
            this.deliveryOptionDTOList.map((item, i) => {
                if (i === index) {
                    this.deliveryOptionDTOList.splice(index, 1)
                }
            })
            console.log(val, index, '=========删除单个');

        },
        //编辑单个外卖范围
        editScopeItem(val, index) {
            this.list = val
            this.itemIndex = index
            this.isEdit = true
            this.$refs.AddRangeModal.visible = true;
            
        },



    },

}
</script>

<style lang="scss" scoped>
.rangewrap {
    width: 28rem;
    height: 350px;
    background-color: #f4f4f4;
    overflow-y: auto;
}

#map {
    width: 100%;
    height: 350px;
}



.custom-map-control-button {
    background-color: #fff;
    border: 0;
    border-radius: 2px;
    box-shadow: 0 1px 4px -1px rgba(0, 0, 0, 0.3);
    margin: 10px;
    padding: 0 0.5em;
    font: 400 18px Roboto, Arial, sans-serif;
    overflow: hidden;
    height: 40px;
    cursor: pointer;
}

.custom-map-control-button:hover {
    background: rgb(235, 235, 235);
}
</style>