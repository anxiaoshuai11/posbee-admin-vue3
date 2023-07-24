<template>
    <b-row class="m-0 py-20 px-32">
        <b-col lg="2" md="6" sm="12">
            <b-form-group
                label="打印方案名称"
                label-for="input-default"
                class="m-0"
            >
                <b-form-input v-model="form.name" placeholder="请输入打印方案名称"/>
            </b-form-group>
        </b-col>
        <b-col lg="2" md="6" sm="12">
            <b-form-group
                label="方案类型"
                label-for="input-default"
                class="m-0"
            >
                <v-select
                    v-model="form.type"
                    :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                    label="label"
                    :options="typeOption"
                    :clearable="false"
                    placeholder="方案类型"
                />
            </b-form-group>
        </b-col>
        <b-col lg="8" md="12" sm="12">
            <b-form-group
                label="就餐方式"
                label-for="input-default"
                class="m-0"
            >
                <b-row class="p-0">
                    <b-col lg="3" md="6" sm="12" class="">
                        <v-select
                            v-model="form.diningStyle"
                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                            label="label"
                            :options="diningStyleOption"
                            :clearable="false"
                            placeholder="就餐方式"
                        />
                    </b-col>
                    <b-col lg="6" md="6" sm="12" class="pl-40">
                        <b-button
                            v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                            variant="primary"
                            class="w-94"
                            @click="$emit('search')"
                        >查询
                        </b-button>
                        <b-button
                            class="resetBtn w-94 cancel-btn ml-20"
                            variant="outline-primary"
                            @click="resetFun"
                        >重置
                        </b-button>
                    </b-col>
                </b-row>
            </b-form-group>
        </b-col>
    </b-row>
</template>

<script>
    import {typeOption, diningStyleOption} from '@/dictionary/printer'
    export default {
        data() {
            this.typeOption = typeOption
            this.diningStyleOption = diningStyleOption
            return {
                form: {
                    name: '',
                    type: null,
                    diningStyle: null
                }
            }
        },
        watch: {
            form: {
                handler(newVal) {
                    this.$emit('input', newVal)
                },
                deep: true
            }
        },
        methods: {
            resetFun() {
                Object.assign(this.$data, this.$options.data())
            },

        }
    }

</script>

<style>

</style>
