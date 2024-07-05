<template>
    <div class="mt-2">
        <div class="d-flex align-items-center justify-content-lg-start" :class="index > 0 ? 'mt-1' : ''" v-for="(item, index) in intervalArr" :key="index">
            <div class="interval px-20 py-12 p-sm-12 p-xs-12 d-flex align-items-center">
                <div class="d-flex align-items-center">
                    <!--分钟-->
                    <b-input-group :append="$t('minutes')" class="input-group-merge w-128">
                        <!--时长-->
                        <b-form-input type="number" v-model="item.start" :placeholder="$t('duration')" />
                    </b-input-group>
                    <span class="mx-lg-2 mx-md-2 mx-sm-2 mx-xs-8">—</span>
                    <!--分钟-->
                    <b-input-group :append="$t('minutes')" class="input-group-merge w-128">
                        <!--时长-->
                        <b-form-input type="number" v-model="item.end" :placeholder="$t('duration')" />
                    </b-input-group>
                </div>
                <div class="interval--close ml-2" @click="deleteIntervalBtn(index)">
                    <feather-icon size="20" icon="XIcon" />
                </div>
                <b-button v-ripple.400="'rgba(234, 84, 85, 0.15)'" variant="outline-danger" class="w-100 mt-xs-20 d-none" @click="deleteIntervalBtn(index)">
                    {{ $t('delete') }}
                </b-button>
            </div>
        </div>
        <b-button v-ripple.400="'rgba(113, 102, 240, 0.15)'" variant="flat-primary" class="mt-2 p-0" @click="addIntervalFun">+ {{ $t('addTimeInterval') }}</b-button>
    </div>
</template>

<script>
export default {
    props: {
        value: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            intervalArr: []
        };
    },
    watch: {
        intervalArr: {
            handler(newVal) {
                this.$emit('input', newVal);
            },
            deep: true
        },
        value: {
            handler(newVal) {
                this.intervalArr = newVal;
            },
            immediate: true
        }
    },
    methods: {
        checkFrom() {
            let error = {
                check: true,
                msg: ''
            };
            return new Promise((resolve, reject) => {
                if (this.intervalArr.length === 1) {
                    return resolve(error);
                }
                let contrastArr = [];
                let isError = this.intervalArr.some((item, index) => {
                    if (index === 0) {
                        contrastArr.push(item);
                        return false;
                    }
                    //查找是否有相同的对象
                    let hasIndex = contrastArr.findIndex((obj) => {
                        if (item.start === obj.start && item.end === obj.end) {
                            //等位时长区间出现重复，请检查。
                            error.msg = this.$t('durationIntervalRepeated');
                            return true;
                        }
                        return false;
                    });
                    //有相同的对象
                    if (hasIndex !== -1) {
                        return true;
                    } else {
                        contrastArr.push(item);
                    }
                });
                error.check = !isError;
                if (error.check) {
                    resolve(error);
                } else {
                    reject(error);
                    this.$message.error(error.msg);
                }
            });
        },
        addIntervalFun() {
            this.intervalArr.push({ start: 1, end: 20 });
        },
        deleteIntervalBtn(index) {
            this.intervalArr = this.intervalArr.filter((item, i) => index !== i);
        }
    }
};
</script>

<style lang="scss" scoped>
.interval {
    /*width: 456px;*/
    /*padding: 17px 20px;*/
    border-radius: 4px;
    background-color: #f5f5fa;
    &--close {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 2px solid #e6e6e6;
        background-color: #ffffff;
        cursor: pointer;
        display: flex;
        justify-content: center;
        align-items: center;
        &:hover {
            transform: scale(1.1);
        }
        img {
            width: 100%;
            height: 100%;
            margin: 0;
            padding: 0;
        }
    }
}

::v-deep .input-group-text {
    color: #999999;
}
</style>
