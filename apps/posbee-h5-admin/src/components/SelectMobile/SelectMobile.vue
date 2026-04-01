<template>
    <div>
        <div class="input-select" v-if="multiple" @click="dialogShow = true">
            <div>
                <el-tag size="small" type="info" class="mr-10">{{ getTagName }}</el-tag>
                <el-tag size="small" type="info" v-show="value.length - 1">+{{ value.length - 1 }}</el-tag>
            </div>
            <van-icon name="arrow-down" color="#B9B9C3"></van-icon>
        </div>
        <div class="input-select" v-else @click="dialogShow = true">
            <div>
                {{ getSimpleLabel }}
            </div>
            <van-icon name="arrow-down" color="#B9B9C3"></van-icon>
        </div>
        <van-popup v-model="dialogShow" position="bottom" :lock-scroll="false">
            <div class="popup-header">
                <span @click="dialogShow = false">{{ $t('cancel') }}</span>
                <span @click="dialogShow = false" class="check-color">{{ $t('sure') }}</span>
            </div>
            <div class="popup-content">
                <van-checkbox-group v-model="value" v-if="multiple">
                    <div class="mutiple-box" v-for="(item, i) in list" :key="i">
                        <van-checkbox :name="item[valueKey]" @click="checkbox(item[valueKey])">
                            <template #icon="props">
                                <img class="img-icon" :src="props.checked ? require('@/assets/image/common/icon-check.png') : require('@/assets/image/common/icon-default.png')" />
                            </template>
                            <span :class="value.includes(item[valueKey]) ? 'check-color' : ''">{{ item[labelKey] }}</span>
                        </van-checkbox>
                    </div>
                </van-checkbox-group>
                <div v-else>
                    <div v-for="(item, i) in list" :key="i">
                        <div class="single-box" @click="chooseItem(item[valueKey])">
                            <div :class="value == item[valueKey] ? 'check-color' : ''">{{ item[labelKey] }}</div>
                            <van-icon v-show="value == item[valueKey]" size="1.5rem" color="#695AFF" name="success" />
                        </div>
                    </div>
                </div>
            </div>
        </van-popup>
    </div>
</template>
<script>
export default {
    model: {
        prop: 'value',
        event: 'updateValue'
    },
    props: {
        value: {
            type: String | Array,
            default: ''
        },
        multiple: {
            type: Boolean,
            default: false
        },
        list: {
            type: Array,
            default: []
        },
        valueKey: {
            type: String,
            default: 'id'
        },
        labelKey: {
            type: String,
            default: 'label'
        }
    },
    watch: {
        value: {
            handler(newVal) {
                this.$emit('updateValue', newVal);
            },
            deep: true
        }
    },
    data() {
        return {
            dialogShow: false
        };
    },
    computed: {
        getTagName() {
            let data = this.list.find((item) => item[this.valueKey] === this.value[0]);
            return data ? data[this.labelKey] : this.$t('all');
        },
        getSimpleLabel() {
            let data = this.list.find((item) => item[this.valueKey] === this.value);
            return data ? data[this.labelKey] : this.$t('all');
        }
    },
    methods: {
        checkbox(id) {
            if (id === '') {
                this.value = [''];
            } else {
                const findIndex = this.value.findIndex((item) => item === '');
                if (findIndex != -1) {
                    this.value.splice(findIndex, 1);
                }
                if (this.value.length == 0 && findIndex == -1) {
                    this.value = [''];
                }
            }
        },
        chooseItem(val) {
            this.value = val;
        }
    }
};
</script>
<style scoped lang="scss">
.input-select {
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    padding: 0 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}
.check-color {
    color: #695aff;
}
.popup-header {
    padding: 1rem 1.6667rem;
    font-size: 1.1667rem;
    display: flex;
    justify-content: space-between;
    font-weight: 600;
    border-bottom: 0.0417rem solid #e6e6e6;
}
.popup-content {
    max-height: 350px;
    overflow-y: scroll;
}
.mutiple-box {
    padding: 1.25rem 1.6667rem;
    border-bottom: 0.0417rem solid #ebebeb;
    .img-icon {
        width: 1.2rem;
        height: 1.2rem;
    }
}
.single-box {
    padding: 0.5rem 1.6667rem;
    border-bottom: 0.0417rem solid #ebebeb;
    display: flex;
    justify-content: space-between;
    align-items: center;
}
</style>
