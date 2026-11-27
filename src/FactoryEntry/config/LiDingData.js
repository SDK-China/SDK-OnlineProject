// ============================================================
// 礼鼎(LiDing) 报文本体 —— 由 QA01_request_body.bin 一次性固化而来
// 目的：礼鼎不再依赖抓包文件，与鹏鼎一样纯配置驱动
// ------------------------------------------------------------
// 固化校验（2026-11-27）：
//   JSON.stringify(LIDING_TEMPLATE_JSON) 与抓包原文 value 逐字节相同（109746 字节）
//   LIDING_TEMPLATE_JSON 共 25 个组件，人员表内含 31 人
// ⚠️ 本文件是报文"原件"。改它等于改发包格式，动之前先跑一遍报文指纹比对。
//
//   value 的还原方式：JSON.stringify(LIDING_TEMPLATE_JSON)
//   —— 不能改成 format 化的写法（加空格会改变字节）
// ============================================================

const LIDING_TEMPLATE_JSON = [
  {
    "componentName": "SerialNumberField",
    "fieldId": "serialNumberField_lxn9o9dx",
    "label": "单号信息",
    "fieldData": {}
  },
  {
    "componentName": "TextField",
    "fieldId": "textField_lxn9o9e0",
    "label": "申请类型",
    "fieldData": {
      "value": "一般访客"
    }
  },
  {
    "componentName": "TextField",
    "fieldId": "textField_ly2ugh3m",
    "label": "申请人ID",
    "fieldData": {
      "value": "15032325162"
    }
  },
  {
    "componentName": "TextField",
    "fieldId": "textField_lydnpzas",
    "label": "地区代码",
    "fieldData": {
      "value": "QHD"
    }
  },
  {
    "componentName": "TextField",
    "fieldId": "textField_ly3uw4as",
    "label": "法人代码",
    "fieldData": {
      "value": "2030"
    }
  },
  {
    "componentName": "TextField",
    "fieldId": "textField_ly3uw4ar",
    "label": "园区代码",
    "fieldData": {
      "value": "QL"
    }
  },
  {
    "componentName": "TextField",
    "fieldId": "textField_m2lk8mr2",
    "label": "供应商code",
    "fieldData": {
      "value": ""
    }
  },
  {
    "componentName": "RadioField",
    "fieldId": "radioField_m4g9sf7c",
    "label": "是否外籍",
    "fieldData": {
      "value": "否",
      "text": "否"
    },
    "options": [
      {
        "defaultChecked": true,
        "syncLabelValue": true,
        "__sid": "item_m4g9skpu",
        "text": "否",
        "__sid__": "serial_m4g9skpu",
        "value": "否",
        "sid": "serial_m4g9skpu"
      }
    ]
  },
  {
    "componentName": "SelectField",
    "fieldId": "selectField_ly3o95xh",
    "label": "到访园区",
    "fieldData": {
      "value": "秦皇岛礼鼎园区",
      "text": "秦皇岛礼鼎园区"
    },
    "options": [
      {
        "value": "秦皇岛礼鼎园区",
        "text": "秦皇岛礼鼎园区"
      }
    ]
  },
  {
    "componentName": "SelectField",
    "fieldId": "selectField_ly3o95xf",
    "label": "到访公司",
    "fieldData": {
      "value": "礼鼎半导体科技秦皇岛有限公司",
      "text": "礼鼎半导体科技秦皇岛有限公司"
    },
    "options": [
      {
        "value": "礼鼎半导体科技秦皇岛有限公司",
        "text": "礼鼎半导体科技秦皇岛有限公司"
      }
    ]
  },
  {
    "componentName": "SelectField",
    "fieldId": "selectField_lxn9o9eb",
    "label": "身份类型",
    "fieldData": {
      "value": "生产服务（厂商）",
      "text": "生产服务（厂商）"
    },
    "options": [
      {
        "value": "生产服务（厂商）",
        "text": "生产服务（厂商）"
      }
    ]
  },
  {
    "componentName": "SelectField",
    "fieldId": "selectField_lxn9o9ed",
    "label": "服务性质/到访事由",
    "fieldData": {
      "value": "设备维护",
      "text": "设备维护"
    },
    "options": [
      {
        "value": "设备维护",
        "text": "设备维护"
      }
    ]
  },
  {
    "componentName": "SelectField",
    "fieldId": "selectField_lxn9o9ei",
    "label": "到访区域",
    "fieldData": {
      "value": "进入制造现场",
      "text": "进入车间/管制区域"
    },
    "options": [
      {
        "defaultChecked": false,
        "syncLabelValue": false,
        "__sid": "item_m56iixss",
        "text": "进入车间/管制区域",
        "__sid__": "serial_m56iixsp",
        "value": "进入制造现场",
        "sid": "serial_khe7yak4"
      }
    ]
  },
  {
    "componentName": "TextareaField",
    "fieldId": "textareaField_lxn9o9eg",
    "label": "服务/事由描述",
    "fieldData": {
      "value": "配合厂内做工艺参数测试"
    }
  },
  {
    "componentName": "TextField",
    "fieldId": "textField_lxn9o9gc",
    "label": "所属公司/单位名称",
    "fieldData": {
      "value": "VCN01135(昆山友景电路板测试有限公司)"
    }
  },
  {
    "componentName": "RadioField",
    "fieldId": "radioField_lzs3fswt",
    "label": "是否为竞商？",
    "fieldData": {
      "value": "否",
      "text": "否"
    },
    "options": [
      {
        "defaultChecked": false,
        "syncLabelValue": true,
        "__sid": "item_lzs3ftx2",
        "text": "否",
        "__sid__": "serial_lzs3ftx2",
        "value": "否",
        "sid": "serial_lzs3ftx2"
      }
    ]
  },
  {
    "componentName": "TableField",
    "fieldId": "tableField_lxv44os5",
    "label": "人员信息",
    "fieldData": {
      "value": [
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "130323199212166434"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "张江路"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "15032325162"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "D95887DA-8556-409E-924D-01E45147D51C.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260109/28541b49be11e72487eb22f3512838c9.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260109/28541b49be11e72487eb22f3512838c9.jpeg",
                  "size": 30246,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260109/28541b49be11e72487eb22f3512838c9.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "15901FE1-F5E2-4D79-A8DC-DD336AB8BF41.jpeg",
                  "previewUrl": "/o/4N966P61MH62IZX1KD1JJ409E28X3R1PCG6KMS5?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_NE45NjZQNjFNSDYySVpYMUtEMUpKNDA5RTI4WDNSMVBDRzZLTVI1.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/4N966P61MH62IZX1KD1JJ409E28X3R1PCG6KMS5?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_NE45NjZQNjFNSDYySVpYMUtEMUpKNDA5RTI4WDNSMVBDRzZLTVI1.jpeg&instId=&type=download",
                  "size": 259633,
                  "url": "/o/4N966P61MH62IZX1KD1JJ409E28X3R1PCG6KMS5?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_NE45NjZQNjFNSDYySVpYMUtEMUpKNDA5RTI4WDNSMVBDRzZLTVI1.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_NE45NjZQNjFNSDYySVpYMUtEMUpKNDA5RTI4WDNSMVBDRzZLTVI1.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "6986E301-34CD-46A6-9437-DBA56489AF59.jpeg",
                  "previewUrl": "/o/5Z9661A1ZM62MCMONVXZX41GLKEU3AG9DG6KMV4?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_NVo5NjYxQTFaTTYyTUNNT05WWFpYNDFHTEtFVTNBRzlERzZLTVU0.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/5Z9661A1ZM62MCMONVXZX41GLKEU3AG9DG6KMV4?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_NVo5NjYxQTFaTTYyTUNNT05WWFpYNDFHTEtFVTNBRzlERzZLTVU0.jpeg&instId=&type=download",
                  "size": 196391,
                  "url": "/o/5Z9661A1ZM62MCMONVXZX41GLKEU3AG9DG6KMV4?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_NVo5NjYxQTFaTTYyTUNNT05WWFpYNDFHTEtFVTNBRzlERzZLTVU0.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_NVo5NjYxQTFaTTYyTUNNT05WWFpYNDFHTEtFVTNBRzlERzZLTVU0.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "130323199806141058"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "刘宏飞"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "15033580980"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "E79738A9-169B-4773-9980-7E4928801A2A.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260109/e7bdd56aaac7fd271307d2cc4b6fe2fb.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260109/e7bdd56aaac7fd271307d2cc4b6fe2fb.jpeg",
                  "size": 24529,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260109/e7bdd56aaac7fd271307d2cc4b6fe2fb.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "16A5E048-168F-49AE-9924-32334F81513E.jpeg",
                  "previewUrl": "/o/6UF66HD12172EZVNONCEQ97B4AE83PTLFG6KMO3?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_NlVGNjZIRDEyMTcyRVpWTk9OQ0VROTdCNEFFODNQVExGRzZLTU4z.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/6UF66HD12172EZVNONCEQ97B4AE83PTLFG6KMO3?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_NlVGNjZIRDEyMTcyRVpWTk9OQ0VROTdCNEFFODNQVExGRzZLTU4z.jpeg&instId=&type=download",
                  "size": 608283,
                  "url": "/o/6UF66HD12172EZVNONCEQ97B4AE83PTLFG6KMO3?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_NlVGNjZIRDEyMTcyRVpWTk9OQ0VROTdCNEFFODNQVExGRzZLTU4z.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_NlVGNjZIRDEyMTcyRVpWTk9OQ0VROTdCNEFFODNQVExGRzZLTU4z.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "BB9876F5-533B-4AB6-A55B-02921D32AEE3.jpeg",
                  "previewUrl": "/o/69666KD15272UFVXG1C1X9UC1B2D27I2GG6KMG2?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Njk2NjZLRDE1MjcyVUZWWEcxQzFYOVVDMUIyRDI3STJHRzZLTUYy.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/69666KD15272UFVXG1C1X9UC1B2D27I2GG6KMG2?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Njk2NjZLRDE1MjcyVUZWWEcxQzFYOVVDMUIyRDI3STJHRzZLTUYy.jpeg&instId=&type=download",
                  "size": 196391,
                  "url": "/o/69666KD15272UFVXG1C1X9UC1B2D27I2GG6KMG2?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Njk2NjZLRDE1MjcyVUZWWEcxQzFYOVVDMUIyRDI3STJHRzZLTUYy.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_Njk2NjZLRDE1MjcyVUZWWEcxQzFYOVVDMUIyRDI3STJHRzZLTUYy.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "130323199003076416"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "张江宽"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "15383880646"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "91E9343A-8110-4A50-A5B4-794B4B2879AA.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260202/175388e0e4681e10c2b22d31300c5616.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260202/175388e0e4681e10c2b22d31300c5616.jpeg",
                  "size": 194081,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260202/175388e0e4681e10c2b22d31300c5616.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "6925A12C-7AA8-4B34-81B3-53B1707C15AA.jpeg",
                  "previewUrl": "/o/CSA66L713LV2YLOJMNFVMC5W2XG121R0MO4LME?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Q1NBNjZMNzEzTFYyWUxPSk1ORlZNQzVXMlhHMTIxUjBNTzRMTUQ$.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/CSA66L713LV2YLOJMNFVMC5W2XG121R0MO4LME?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Q1NBNjZMNzEzTFYyWUxPSk1ORlZNQzVXMlhHMTIxUjBNTzRMTUQ$.jpeg&instId=&type=download",
                  "size": 492767,
                  "url": "/o/CSA66L713LV2YLOJMNFVMC5W2XG121R0MO4LME?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Q1NBNjZMNzEzTFYyWUxPSk1ORlZNQzVXMlhHMTIxUjBNTzRMTUQ$.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_Q1NBNjZMNzEzTFYyWUxPSk1ORlZNQzVXMlhHMTIxUjBNTzRMTUQ$.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "61C2780E-C457-4538-BE66-A2910AE0B7D0.jpeg",
                  "previewUrl": "/o/BM666VC1PIV2HVBQLIKQ1AN0ZNX23I66MO4LMI1?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Qk02NjZWQzFQSVYySFZCUUxJS1ExQU4wWk5YMjNJNjZNTzRMTUgx.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/BM666VC1PIV2HVBQLIKQ1AN0ZNX23I66MO4LMI1?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Qk02NjZWQzFQSVYySFZCUUxJS1ExQU4wWk5YMjNJNjZNTzRMTUgx.jpeg&instId=&type=download",
                  "size": 284981,
                  "url": "/o/BM666VC1PIV2HVBQLIKQ1AN0ZNX23I66MO4LMI1?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Qk02NjZWQzFQSVYySFZCUUxJS1ExQU4wWk5YMjNJNjZNTzRMTUgx.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_Qk02NjZWQzFQSVYySFZCUUxJS1ExQU4wWk5YMjNJNjZNTzRMTUgx.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "130323198909046411"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "付海超"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "15369698121"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "7F059150-1A16-4361-AE9F-3E30DC65C586.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260109/1c29eb2dad20ee54245835696f4ac863.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260109/1c29eb2dad20ee54245835696f4ac863.jpeg",
                  "size": 252090,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260109/1c29eb2dad20ee54245835696f4ac863.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "BA09230D-E05B-4035-BBA6-F9283BABDF6E.jpeg",
                  "previewUrl": "/o/KZ966DA19172EUQ0GRH09DWH9E7Z1JQNHG6KM63?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_S1o5NjZEQTE5MTcyRVVRMEdSSDA5RFdIOUU3WjFKUU5IRzZLTTUz.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/KZ966DA19172EUQ0GRH09DWH9E7Z1JQNHG6KM63?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_S1o5NjZEQTE5MTcyRVVRMEdSSDA5RFdIOUU3WjFKUU5IRzZLTTUz.jpeg&instId=&type=download",
                  "size": 50101,
                  "url": "/o/KZ966DA19172EUQ0GRH09DWH9E7Z1JQNHG6KM63?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_S1o5NjZEQTE5MTcyRVVRMEdSSDA5RFdIOUU3WjFKUU5IRzZLTTUz.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_S1o5NjZEQTE5MTcyRVVRMEdSSDA5RFdIOUU3WjFKUU5IRzZLTTUz.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "DFBA9D02-A2BB-4524-A75D-50672834806D.jpeg",
                  "previewUrl": "/o/JLA66OD11272SVMYMLZWY569HKZX3P8ZHG6KMM2?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SkxBNjZPRDExMjcyU1ZNWU1MWldZNTY5SEtaWDNQOFpIRzZLTUwy.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/JLA66OD11272SVMYMLZWY569HKZX3P8ZHG6KMM2?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SkxBNjZPRDExMjcyU1ZNWU1MWldZNTY5SEtaWDNQOFpIRzZLTUwy.jpeg&instId=&type=download",
                  "size": 196391,
                  "url": "/o/JLA66OD11272SVMYMLZWY569HKZX3P8ZHG6KMM2?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SkxBNjZPRDExMjcyU1ZNWU1MWldZNTY5SEtaWDNQOFpIRzZLTUwy.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_SkxBNjZPRDExMjcyU1ZNWU1MWldZNTY5SEtaWDNQOFpIRzZLTUwy.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "台胞证",
              "text": "台胞证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg3",
                "text": "台胞证",
                "__sid__": "serial_lxjzgsg2",
                "value": "台胞证",
                "sid": "serial_lxjzgsg2"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "05843348"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "张道玄"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "15117958009"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "6FFBBEE4-AD19-4037-B6AA-D3BDFADB3E91.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20251210/56fb5f860980990c9956c7ef7961bc92.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20251210/56fb5f860980990c9956c7ef7961bc92.jpeg",
                  "size": 75725,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20251210/56fb5f860980990c9956c7ef7961bc92.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "1717EDF6-0E2B-43C1-A7EE-D5F68D0EA815.jpeg",
                  "previewUrl": "/o/KPE66UA13LB10W3ZK88MF827SS2J2XNFTBZIMD7?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_S1BFNjZVQTEzTEIxMFczWks4OE1GODI3U1MySjJYTkZUQlpJTUM3.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/KPE66UA13LB10W3ZK88MF827SS2J2XNFTBZIMD7?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_S1BFNjZVQTEzTEIxMFczWks4OE1GODI3U1MySjJYTkZUQlpJTUM3.jpeg&instId=&type=download",
                  "size": 291292,
                  "url": "/o/KPE66UA13LB10W3ZK88MF827SS2J2XNFTBZIMD7?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_S1BFNjZVQTEzTEIxMFczWks4OE1GODI3U1MySjJYTkZUQlpJTUM3.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_S1BFNjZVQTEzTEIxMFczWks4OE1GODI3U1MySjJYTkZUQlpJTUM3.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "45460569-1744-43FF-ABCB-7704C62498AA.jpeg",
                  "previewUrl": "/o/Q7C66ZC1CSB1AKEQLJBVS51WRKWB37BLTBZIMH2?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_UTdDNjZaQzFDU0IxQUtFUUxKQlZTNTFXUktXQjM3QkxUQlpJTUcy.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/Q7C66ZC1CSB1AKEQLJBVS51WRKWB37BLTBZIMH2?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_UTdDNjZaQzFDU0IxQUtFUUxKQlZTNTFXUktXQjM3QkxUQlpJTUcy.jpeg&instId=&type=download",
                  "size": 256027,
                  "url": "/o/Q7C66ZC1CSB1AKEQLJBVS51WRKWB37BLTBZIMH2?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_UTdDNjZaQzFDU0IxQUtFUUxKQlZTNTFXUktXQjM3QkxUQlpJTUcy.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_UTdDNjZaQzFDU0IxQUtFUUxKQlZTNTFXUktXQjM3QkxUQlpJTUcy.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "台胞证",
              "text": "台胞证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg3",
                "text": "台胞证",
                "__sid__": "serial_lxjzgsg2",
                "value": "台胞证",
                "sid": "serial_lxjzgsg2"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "12045192"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "张乃文"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "18232369251"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "C8B3BDB9-6855-478A-BF15-297981AD1144.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260301/3ef25e1ed13fbebc9ffee6b77bd7dd8d.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260301/3ef25e1ed13fbebc9ffee6b77bd7dd8d.jpeg",
                  "size": 39744,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260301/3ef25e1ed13fbebc9ffee6b77bd7dd8d.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "B3AFBBD6-6219-477F-8331-64DB97D2F8FC.jpeg",
                  "previewUrl": "/o/HA666291NDM35PJBGXBK7CZLN12I3LKOX27MMM2?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SEE2NjYyOTFORE0zNVBKQkdYQks3Q1pMTjEySTNMS09YMjdNTUwy.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/HA666291NDM35PJBGXBK7CZLN12I3LKOX27MMM2?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SEE2NjYyOTFORE0zNVBKQkdYQks3Q1pMTjEySTNMS09YMjdNTUwy.jpeg&instId=&type=download",
                  "size": 98044,
                  "url": "/o/HA666291NDM35PJBGXBK7CZLN12I3LKOX27MMM2?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SEE2NjYyOTFORE0zNVBKQkdYQks3Q1pMTjEySTNMS09YMjdNTUwy.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_SEE2NjYyOTFORE0zNVBKQkdYQks3Q1pMTjEySTNMS09YMjdNTUwy.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "64999087-B33F-4FF5-AEB5-5F6F54516DAB.jpeg",
                  "previewUrl": "/o/KPE66991YXM3BPQWFDBA5B1LSNDW393TX27MM7?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_S1BFNjY5OTFZWE0zQlBRV0ZEQkE1QjFMU05EVzM5M1RYMjdNTTY$.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/KPE66991YXM3BPQWFDBA5B1LSNDW393TX27MM7?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_S1BFNjY5OTFZWE0zQlBRV0ZEQkE1QjFMU05EVzM5M1RYMjdNTTY$.jpeg&instId=&type=download",
                  "size": 287202,
                  "url": "/o/KPE66991YXM3BPQWFDBA5B1LSNDW393TX27MM7?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_S1BFNjY5OTFZWE0zQlBRV0ZEQkE1QjFMU05EVzM5M1RYMjdNTTY$.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_S1BFNjY5OTFZWE0zQlBRV0ZEQkE1QjFMU05EVzM5M1RYMjdNTTY$.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "港澳身份证",
              "text": "港澳身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg6",
                "text": "港澳身份证",
                "__sid__": "serial_lxjzgsg5",
                "value": "港澳身份证",
                "sid": "serial_lxjzgsg5"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "K139312(A)"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "陈毅鸿"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "15002048379"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "09D7C601-D956-467B-B308-4BB897CCDE5B.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260210/3a8d04e8d21ab76a515d93547a321ec0.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260210/3a8d04e8d21ab76a515d93547a321ec0.jpeg",
                  "size": 115890,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260210/3a8d04e8d21ab76a515d93547a321ec0.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "7F0A654E-4674-4838-943B-7B7F0327B16F.jpeg",
                  "previewUrl": "/o/RZE66871ISZ24U5MLWQKVBSDJBP02R49AYFLMAE?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_UlpFNjY4NzFJU1oyNFU1TUxXUUtWQlNESkJQMDJSNDlBWUZMTTlF.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/RZE66871ISZ24U5MLWQKVBSDJBP02R49AYFLMAE?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_UlpFNjY4NzFJU1oyNFU1TUxXUUtWQlNESkJQMDJSNDlBWUZMTTlF.jpeg&instId=&type=download",
                  "size": 283512,
                  "url": "/o/RZE66871ISZ24U5MLWQKVBSDJBP02R49AYFLMAE?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_UlpFNjY4NzFJU1oyNFU1TUxXUUtWQlNESkJQMDJSNDlBWUZMTTlF.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_UlpFNjY4NzFJU1oyNFU1TUxXUUtWQlNESkJQMDJSNDlBWUZMTTlF.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "5E4719F8-FBC8-4576-8EDF-9BACBFBEA599.jpeg",
                  "previewUrl": "/o/SIC66A91UUZ2ZM4UGBLSCCR0B2CX2UQHAYFLM9F?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_U0lDNjZBOTFVVVoyWk00VUdCTFNDQ1IwQjJDWDJVUUhBWUZMTThG.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/SIC66A91UUZ2ZM4UGBLSCCR0B2CX2UQHAYFLM9F?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_U0lDNjZBOTFVVVoyWk00VUdCTFNDQ1IwQjJDWDJVUUhBWUZMTThG.jpeg&instId=&type=download",
                  "size": 118074,
                  "url": "/o/SIC66A91UUZ2ZM4UGBLSCCR0B2CX2UQHAYFLM9F?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_U0lDNjZBOTFVVVoyWk00VUdCTFNDQ1IwQjJDWDJVUUhBWUZMTThG.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_U0lDNjZBOTFVVVoyWk00VUdCTFNDQ1IwQjJDWDJVUUhBWUZMTThG.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "431222199712053313"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "向林"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "13378926996"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "BB8383B9-66CE-4E04-97F5-8C22C2625B2C.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20251210/3c0c9a694e5edd729d13886eecc441bf.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20251210/3c0c9a694e5edd729d13886eecc441bf.jpeg",
                  "size": 249284,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20251210/3c0c9a694e5edd729d13886eecc441bf.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "C92A027C-1F58-4EE0-B240-3BAD1A572ECE.jpeg",
                  "previewUrl": "/o/VXE662B1IRB1PKRHJS083CONNJFA3UOURBZIMR3?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_VlhFNjYyQjFJUkIxUEtSSEpTMDgzQ09OTkpGQTNVT1VSQlpJTVEz.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/VXE662B1IRB1PKRHJS083CONNJFA3UOURBZIMR3?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_VlhFNjYyQjFJUkIxUEtSSEpTMDgzQ09OTkpGQTNVT1VSQlpJTVEz.jpeg&instId=&type=download",
                  "size": 997554,
                  "url": "/o/VXE662B1IRB1PKRHJS083CONNJFA3UOURBZIMR3?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_VlhFNjYyQjFJUkIxUEtSSEpTMDgzQ09OTkpGQTNVT1VSQlpJTVEz.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_VlhFNjYyQjFJUkIxUEtSSEpTMDgzQ09OTkpGQTNVT1VSQlpJTVEz.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "A1428E3E-64E5-4212-8956-39C7C6A08D8D.jpeg",
                  "previewUrl": "/o/NZE66ID1JX61YMSLJ9TJ3CSKDL1I2TN0SBZIMGQ?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_TlpFNjZJRDFKWDYxWU1TTEo5VEozQ1NLREwxSTJUTjBTQlpJTUZR.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/NZE66ID1JX61YMSLJ9TJ3CSKDL1I2TN0SBZIMGQ?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_TlpFNjZJRDFKWDYxWU1TTEo5VEozQ1NLREwxSTJUTjBTQlpJTUZR.jpeg&instId=&type=download",
                  "size": 256027,
                  "url": "/o/NZE66ID1JX61YMSLJ9TJ3CSKDL1I2TN0SBZIMGQ?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_TlpFNjZJRDFKWDYxWU1TTEo5VEozQ1NLREwxSTJUTjBTQlpJTUZR.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_TlpFNjZJRDFKWDYxWU1TTEo5VEozQ1NLREwxSTJUTjBTQlpJTUZR.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "522731200001103611"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "王煊廷"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "13554553370"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "3DCED237-3CFF-48D6-BABD-4C8D93E93DB0.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260224/56ae3fa6f33196407eb74c95503f8e41.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260224/56ae3fa6f33196407eb74c95503f8e41.jpeg",
                  "size": 20501,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260224/56ae3fa6f33196407eb74c95503f8e41.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "5D128938-A6D9-4751-905A-5E44CC2BB40C.jpeg",
                  "previewUrl": "/o/RZE6687106538YX7OZPTBC5PHUGR3YSCNWZLM0Z?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_UlpFNjY4NzEwNjUzOFlYN09aUFRCQzVQSFVHUjNZU0NOV1pMTVpZ.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/RZE6687106538YX7OZPTBC5PHUGR3YSCNWZLM0Z?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_UlpFNjY4NzEwNjUzOFlYN09aUFRCQzVQSFVHUjNZU0NOV1pMTVpZ.jpeg&instId=&type=download",
                  "size": 138531,
                  "url": "/o/RZE6687106538YX7OZPTBC5PHUGR3YSCNWZLM0Z?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_UlpFNjY4NzEwNjUzOFlYN09aUFRCQzVQSFVHUjNZU0NOV1pMTVpZ.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_UlpFNjY4NzEwNjUzOFlYN09aUFRCQzVQSFVHUjNZU0NOV1pMTVpZ.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "6720C727-86B3-4888-B537-A107559606F8.jpeg",
                  "previewUrl": "/o/IV966DA1EY33JQV5HALM9DTZSVBV36IJNWZLMXC?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SVY5NjZEQTFFWTMzSlFWNUhBTE05RFRaU1ZCVjM1SUpOV1pMTVdD.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/IV966DA1EY33JQV5HALM9DTZSVBV36IJNWZLMXC?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SVY5NjZEQTFFWTMzSlFWNUhBTE05RFRaU1ZCVjM1SUpOV1pMTVdD.jpeg&instId=&type=download",
                  "size": 181675,
                  "url": "/o/IV966DA1EY33JQV5HALM9DTZSVBV36IJNWZLMXC?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SVY5NjZEQTFFWTMzSlFWNUhBTE05RFRaU1ZCVjM1SUpOV1pMTVdD.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_SVY5NjZEQTFFWTMzSlFWNUhBTE05RFRaU1ZCVjM1SUpOV1pMTVdD.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "130321200204166218"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "邵相辉"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "18533525354"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "E5917821-CB7C-4540-94FC-26B528FCF306.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260224/91d8e08a475b4111893b2f5d08502f0c.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260224/91d8e08a475b4111893b2f5d08502f0c.jpeg",
                  "size": 46702,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260224/91d8e08a475b4111893b2f5d08502f0c.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "9DDEA08D-F2A0-45CE-A506-8BA49B506A4B.jpeg",
                  "previewUrl": "/o/BN966AA1VM53QR7QPBJWDC8D0MRC2YKJQWZLMA11?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Qk45NjZBQTFWTTUzUVI3UVBCSldEQzhEME1SQzJYS0pRV1pMTTkxMQ$$.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/BN966AA1VM53QR7QPBJWDC8D0MRC2YKJQWZLMA11?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Qk45NjZBQTFWTTUzUVI3UVBCSldEQzhEME1SQzJYS0pRV1pMTTkxMQ$$.jpeg&instId=&type=download",
                  "size": 169663,
                  "url": "/o/BN966AA1VM53QR7QPBJWDC8D0MRC2YKJQWZLMA11?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Qk45NjZBQTFWTTUzUVI3UVBCSldEQzhEME1SQzJYS0pRV1pMTTkxMQ$$.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_Qk45NjZBQTFWTTUzUVI3UVBCSldEQzhEME1SQzJYS0pRV1pMTTkxMQ$$.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "21E6FFEC-30C6-4ED2-A47A-3420D12A8E67.jpeg",
                  "previewUrl": "/o/GC966A81I133M0J2G3G6LANZSA063YNOQWZLM5T?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_R0M5NjZBODFJMTMzTTBKMkczRzZMQU5aU0EwNjNZTk9RV1pMTTRU.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/GC966A81I133M0J2G3G6LANZSA063YNOQWZLM5T?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_R0M5NjZBODFJMTMzTTBKMkczRzZMQU5aU0EwNjNZTk9RV1pMTTRU.jpeg&instId=&type=download",
                  "size": 130119,
                  "url": "/o/GC966A81I133M0J2G3G6LANZSA063YNOQWZLM5T?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_R0M5NjZBODFJMTMzTTBKMkczRzZMQU5aU0EwNjNZTk9RV1pMTTRU.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_R0M5NjZBODFJMTMzTTBKMkczRzZMQU5aU0EwNjNZTk9RV1pMTTRU.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "45022119890405243X"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "曾静"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "15814059259"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "9A53F519-EA19-42CC-8EC0-2F8B559EC4EF.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260301/91525386976d2d8623d1f50b2a4ca6a6.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260301/91525386976d2d8623d1f50b2a4ca6a6.jpeg",
                  "size": 25511,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260301/91525386976d2d8623d1f50b2a4ca6a6.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "15DE8E79-D558-4BD0-8B87-95E7BC62EC67.jpeg",
                  "previewUrl": "/o/ER766L81YIM39GEKGJM7J8MJHRDY2I2UC37MM22?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_RVI3NjZMODFZSU0zOUdFS0dKTTdKOE1KSFJEWTJIMlVDMzdNTTEy.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/ER766L81YIM39GEKGJM7J8MJHRDY2I2UC37MM22?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_RVI3NjZMODFZSU0zOUdFS0dKTTdKOE1KSFJEWTJIMlVDMzdNTTEy.jpeg&instId=&type=download",
                  "size": 162371,
                  "url": "/o/ER766L81YIM39GEKGJM7J8MJHRDY2I2UC37MM22?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_RVI3NjZMODFZSU0zOUdFS0dKTTdKOE1KSFJEWTJIMlVDMzdNTTEy.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_RVI3NjZMODFZSU0zOUdFS0dKTTdKOE1KSFJEWTJIMlVDMzdNTTEy.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "99FF1D50-0B88-487A-98A3-0C152DE01E96.jpeg",
                  "previewUrl": "/o/2RD66WC16YM3U3LZNLNN36JNL81Q3VZBD37MMA?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_MlJENjZXQzE2WU0zVTNMWk5MTk4zNkpOTDgxUTNWWkJEMzdNTTk$.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/2RD66WC16YM3U3LZNLNN36JNL81Q3VZBD37MMA?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_MlJENjZXQzE2WU0zVTNMWk5MTk4zNkpOTDgxUTNWWkJEMzdNTTk$.jpeg&instId=&type=download",
                  "size": 287202,
                  "url": "/o/2RD66WC16YM3U3LZNLNN36JNL81Q3VZBD37MMA?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_MlJENjZXQzE2WU0zVTNMWk5MTk4zNkpOTDgxUTNWWkJEMzdNTTk$.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_MlJENjZXQzE2WU0zVTNMWk5MTk4zNkpOTDgxUTNWWkJEMzdNTTk$.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "42118119900117631X"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "余新旺"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "13823667656"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "9EF49B38-0487-4FD6-89E4-A9FEDED77411.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260301/0e921fa22d4edff7814b60c5b10d518b.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260301/0e921fa22d4edff7814b60c5b10d518b.jpeg",
                  "size": 268278,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260301/0e921fa22d4edff7814b60c5b10d518b.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "4B755C90-B5A2-4EF9-913F-CF1E877909A0.png",
                  "previewUrl": "/o/WAC66HC1BCM34QXMLOTOT9ZKUA0T28S2H37MMZ2?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_V0FDNjZIQzFCQ00zNFFYTUxPVE9UOVpLVUEwVDI3UzJIMzdNTVky.png&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/WAC66HC1BCM34QXMLOTOT9ZKUA0T28S2H37MMZ2?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_V0FDNjZIQzFCQ00zNFFYTUxPVE9UOVpLVUEwVDI3UzJIMzdNTVky.png&instId=&type=download",
                  "size": 1927279,
                  "url": "/o/WAC66HC1BCM34QXMLOTOT9ZKUA0T28S2H37MMZ2?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_V0FDNjZIQzFCQ00zNFFYTUxPVE9UOVpLVUEwVDI3UzJIMzdNTVky.png&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_V0FDNjZIQzFCQ00zNFFYTUxPVE9UOVpLVUEwVDI3UzJIMzdNTVky.png"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "8DD475B9-7F93-44D7-97BE-426E9BC4BDA7.jpeg",
                  "previewUrl": "/o/FHC663D11DM3908GG7QR97LSAZFN27C7H37MMG3?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_RkhDNjYzRDExRE0zOTA4R0c3UVI5N0xTQVpGTjI3QzdIMzdNTUYz.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/FHC663D11DM3908GG7QR97LSAZFN27C7H37MMG3?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_RkhDNjYzRDExRE0zOTA4R0c3UVI5N0xTQVpGTjI3QzdIMzdNTUYz.jpeg&instId=&type=download",
                  "size": 287202,
                  "url": "/o/FHC663D11DM3908GG7QR97LSAZFN27C7H37MMG3?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_RkhDNjYzRDExRE0zOTA4R0c3UVI5N0xTQVpGTjI3QzdIMzdNTUYz.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_RkhDNjYzRDExRE0zOTA4R0c3UVI5N0xTQVpGTjI3QzdIMzdNTUYz.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "440982199710082597"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "周勇驰"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "13005689415"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "512B176E-CA8C-4D30-8985-85276DD5DCD7.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260228/37ba3627cf8a751b835add619052b917.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260228/37ba3627cf8a751b835add619052b917.jpeg",
                  "size": 145881,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260228/37ba3627cf8a751b835add619052b917.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "CB8F62A4-1154-4903-BF14-8273A0E6B813.png",
                  "previewUrl": "/o/J3H66AC1X6I3IOT5MLVNI5XQJN1I2JCIAO5MMHD?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SjNINjZBQzFYNkkzSU9UNU1MVk5JNVhRSk4xSTJKQ0lBTzVNTUdE.png&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/J3H66AC1X6I3IOT5MLVNI5XQJN1I2JCIAO5MMHD?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SjNINjZBQzFYNkkzSU9UNU1MVk5JNVhRSk4xSTJKQ0lBTzVNTUdE.png&instId=&type=download",
                  "size": 448520,
                  "url": "/o/J3H66AC1X6I3IOT5MLVNI5XQJN1I2JCIAO5MMHD?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SjNINjZBQzFYNkkzSU9UNU1MVk5JNVhRSk4xSTJKQ0lBTzVNTUdE.png&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_SjNINjZBQzFYNkkzSU9UNU1MVk5JNVhRSk4xSTJKQ0lBTzVNTUdE.png"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "27D3FF11-9C92-4821-8BE8-A7DFD464C041.jpeg",
                  "previewUrl": "/o/WJC66KD12GL3M9CILHC348NOXSDT3L4TAO5MMV2?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_V0pDNjZLRDEyR0wzTTlDSUxIQzM0OE5PWFNEVDNLNFRBTzVNTVUy.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/WJC66KD12GL3M9CILHC348NOXSDT3L4TAO5MMV2?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_V0pDNjZLRDEyR0wzTTlDSUxIQzM0OE5PWFNEVDNLNFRBTzVNTVUy.jpeg&instId=&type=download",
                  "size": 124663,
                  "url": "/o/WJC66KD12GL3M9CILHC348NOXSDT3L4TAO5MMV2?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_V0pDNjZLRDEyR0wzTTlDSUxIQzM0OE5PWFNEVDNLNFRBTzVNTVUy.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_V0pDNjZLRDEyR0wzTTlDSUxIQzM0OE5PWFNEVDNLNFRBTzVNTVUy.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "411524200512107656"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "杨瑞"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "17837232175"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "932575B3-AB6C-4510-95BA-29742A11B232.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260301/37c4767f3259a34f34e1a13b141518f7.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260301/37c4767f3259a34f34e1a13b141518f7.jpeg",
                  "size": 69997,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260301/37c4767f3259a34f34e1a13b141518f7.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "8132AD33-0314-4E16-A483-4CF7B7A1682F.jpeg",
                  "previewUrl": "/o/4N966P61PWM3WDFJGYM124EHWS5Z2A37K47MMU?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_NE45NjZQNjFQV00zV0RGSkdZTTEyNEVIV1M1WjJBMzdLNDdNTVQ$.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/4N966P61PWM3WDFJGYM124EHWS5Z2A37K47MMU?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_NE45NjZQNjFQV00zV0RGSkdZTTEyNEVIV1M1WjJBMzdLNDdNTVQ$.jpeg&instId=&type=download",
                  "size": 129931,
                  "url": "/o/4N966P61PWM3WDFJGYM124EHWS5Z2A37K47MMU?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_NE45NjZQNjFQV00zV0RGSkdZTTEyNEVIV1M1WjJBMzdLNDdNTVQ$.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_NE45NjZQNjFQV00zV0RGSkdZTTEyNEVIV1M1WjJBMzdLNDdNTVQ$.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "266CD946-3846-46E9-8809-36766A247A83.jpeg",
                  "previewUrl": "/o/07B66OD17CM3644PK6Z29DZHYB993WZBK47MM94?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_MDdCNjZPRDE3Q00zNjQ0UEs2WjI5RFpIWUI5OTNXWkJLNDdNTTg0.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/07B66OD17CM3644PK6Z29DZHYB993WZBK47MM94?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_MDdCNjZPRDE3Q00zNjQ0UEs2WjI5RFpIWUI5OTNXWkJLNDdNTTg0.jpeg&instId=&type=download",
                  "size": 287202,
                  "url": "/o/07B66OD17CM3644PK6Z29DZHYB993WZBK47MM94?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_MDdCNjZPRDE3Q00zNjQ0UEs2WjI5RFpIWUI5OTNXWkJLNDdNTTg0.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_MDdCNjZPRDE3Q00zNjQ0UEs2WjI5RFpIWUI5OTNXWkJLNDdNTTg0.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "台胞证",
              "text": "台胞证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg3",
                "text": "台胞证",
                "__sid__": "serial_lxjzgsg2",
                "value": "台胞证",
                "sid": "serial_lxjzgsg2"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "08964732"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "赖彦翔"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "13802232660"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "76FFAC1B-8B0A-4665-8CDD-B30F10D63CC2.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260113/e0a70047eed560c88eb5fe303c6768ef.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260113/e0a70047eed560c88eb5fe303c6768ef.jpeg",
                  "size": 271528,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260113/e0a70047eed560c88eb5fe303c6768ef.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "20E45F82-7A3D-43BC-AE85-60FE9C05BCA4.jpeg",
                  "previewUrl": "/o/07B66OD1PEA2UHXCO4MAX4F4AOJG2SBI5WBKMT?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_MDdCNjZPRDFQRUEyVUhYQ080TUFYNEY0QU9KRzJTQkk1V0JLTVM$.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/07B66OD1PEA2UHXCO4MAX4F4AOJG2SBI5WBKMT?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_MDdCNjZPRDFQRUEyVUhYQ080TUFYNEY0QU9KRzJTQkk1V0JLTVM$.jpeg&instId=&type=download",
                  "size": 256846,
                  "url": "/o/07B66OD1PEA2UHXCO4MAX4F4AOJG2SBI5WBKMT?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_MDdCNjZPRDFQRUEyVUhYQ080TUFYNEY0QU9KRzJTQkk1V0JLTVM$.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_MDdCNjZPRDFQRUEyVUhYQ080TUFYNEY0QU9KRzJTQkk1V0JLTVM$.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "5E2127EA-6C2B-4498-A57C-B0AAEE36AC2D.png",
                  "previewUrl": "/o/2DF66AC1TDA2109YKNPCG9DB25HR38166WBKMO3?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_MkRGNjZBQzFUREEyMTA5WUtOUENHOURCMjVIUjM4MTY2V0JLTU4z.png&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/2DF66AC1TDA2109YKNPCG9DB25HR38166WBKMO3?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_MkRGNjZBQzFUREEyMTA5WUtOUENHOURCMjVIUjM4MTY2V0JLTU4z.png&instId=&type=download",
                  "size": 380881,
                  "url": "/o/2DF66AC1TDA2109YKNPCG9DB25HR38166WBKMO3?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_MkRGNjZBQzFUREEyMTA5WUtOUENHOURCMjVIUjM4MTY2V0JLTU4z.png&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_MkRGNjZBQzFUREEyMTA5WUtOUENHOURCMjVIUjM4MTY2V0JLTU4z.png"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "台胞证",
              "text": "台胞证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg3",
                "text": "台胞证",
                "__sid__": "serial_lxjzgsg2",
                "value": "台胞证",
                "sid": "serial_lxjzgsg2"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "06248901"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "马可为"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "18666918961"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "2CE96F53-E3AA-4DAB-A310-2EB7BB6BD15B.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260130/30b4a9c16064228d6d3769c9687dc710.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260130/30b4a9c16064228d6d3769c9687dc710.jpeg",
                  "size": 40653,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260130/30b4a9c16064228d6d3769c9687dc710.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "039A733E-4871-4C23-933D-6F579D1E4D51.jpeg",
                  "previewUrl": "/o/T7C66FB1UPS2TTBYI7SDGDWV7GB12HT6UP0LMM?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_VDdDNjZGQjFVUFMyVFRCWUk3U0RHRFdWN0dCMTJIVDZVUDBMTUw$.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/T7C66FB1UPS2TTBYI7SDGDWV7GB12HT6UP0LMM?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_VDdDNjZGQjFVUFMyVFRCWUk3U0RHRFdWN0dCMTJIVDZVUDBMTUw$.jpeg&instId=&type=download",
                  "size": 145559,
                  "url": "/o/T7C66FB1UPS2TTBYI7SDGDWV7GB12HT6UP0LMM?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_VDdDNjZGQjFVUFMyVFRCWUk3U0RHRFdWN0dCMTJIVDZVUDBMTUw$.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_VDdDNjZGQjFVUFMyVFRCWUk3U0RHRFdWN0dCMTJIVDZVUDBMTUw$.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "689F8E6C-3F00-4162-979D-20DE61D78D58.jpeg",
                  "previewUrl": "/o/17B66F81WOS2GTWRHHI4SAZAGWKU287BUP0LMM?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_MTdCNjZGODFXT1MyR1RXUkhISTRTQVpBR1dLVTI4N0JVUDBMTUw$.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/17B66F81WOS2GTWRHHI4SAZAGWKU287BUP0LMM?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_MTdCNjZGODFXT1MyR1RXUkhISTRTQVpBR1dLVTI4N0JVUDBMTUw$.jpeg&instId=&type=download",
                  "size": 288257,
                  "url": "/o/17B66F81WOS2GTWRHHI4SAZAGWKU287BUP0LMM?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_MTdCNjZGODFXT1MyR1RXUkhISTRTQVpBR1dLVTI4N0JVUDBMTUw$.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_MTdCNjZGODFXT1MyR1RXUkhISTRTQVpBR1dLVTI4N0JVUDBMTUw$.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "港澳身份证",
              "text": "港澳身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg6",
                "text": "港澳身份证",
                "__sid__": "serial_lxjzgsg5",
                "value": "港澳身份证",
                "sid": "serial_lxjzgsg5"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "Z909401(7)"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "冼廷浩"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "19518774377"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "A8EB627A-00F6-4F54-93E2-AA7B9F2E891C.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260310/b68ec94d11eb956e0265c59262011bcf.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260310/b68ec94d11eb956e0265c59262011bcf.jpeg",
                  "size": 57747,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260310/b68ec94d11eb956e0265c59262011bcf.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "BA430D66-DF06-4977-A0FB-4E3DB01E1706.png",
                  "previewUrl": "/o/17B66991E4S3L6LNHC7PW7NQAUVT3XUBNGKMMAE?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_MTdCNjY5OTFFNFMzTDZMTkhDN1BXN05RQVVWVDNYVUJOR0tNTTlF.png&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/17B66991E4S3L6LNHC7PW7NQAUVT3XUBNGKMMAE?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_MTdCNjY5OTFFNFMzTDZMTkhDN1BXN05RQVVWVDNYVUJOR0tNTTlF.png&instId=&type=download",
                  "size": 384445,
                  "url": "/o/17B66991E4S3L6LNHC7PW7NQAUVT3XUBNGKMMAE?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_MTdCNjY5OTFFNFMzTDZMTkhDN1BXN05RQVVWVDNYVUJOR0tNTTlF.png&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_MTdCNjY5OTFFNFMzTDZMTkhDN1BXN05RQVVWVDNYVUJOR0tNTTlF.png"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "25C4E58C-65D1-4F15-8F45-2D799B557C92.png",
                  "previewUrl": "/o/Y6D66071OAS3COT9I9AH84CLRHSL2QPFNGKMMGA?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_WTZENjYwNzFPQVMzQ09UOUk5QUg4NENMUkhTTDJRUEZOR0tNTUZB.png&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/Y6D66071OAS3COT9I9AH84CLRHSL2QPFNGKMMGA?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_WTZENjYwNzFPQVMzQ09UOUk5QUg4NENMUkhTTDJRUEZOR0tNTUZB.png&instId=&type=download",
                  "size": 55613,
                  "url": "/o/Y6D66071OAS3COT9I9AH84CLRHSL2QPFNGKMMGA?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_WTZENjYwNzFPQVMzQ09UOUk5QUg4NENMUkhTTDJRUEZOR0tNTUZB.png&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_WTZENjYwNzFPQVMzQ09UOUk5QUg4NENMUkhTTDJRUEZOR0tNTUZB.png"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "441481198803160892"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "张远彬"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "18098955587"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "F7C8DC6B-7326-4E62-89D2-C24C8C4C5A88.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260312/33cd8c285be82a142482b0cc80cced8f.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260312/33cd8c285be82a142482b0cc80cced8f.jpeg",
                  "size": 21374,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260312/33cd8c285be82a142482b0cc80cced8f.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "825FE22B-2E59-46D1-995D-5B99835B4DEC.jpeg",
                  "previewUrl": "/o/IJA667D1KBX3VUEBOSQVL81OOD123DTRCRMMMH5?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SUpBNjY3RDFLQlgzVlVFQk9TUVZMODFPT0QxMjNEVFJDUk1NTUc1.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/IJA667D1KBX3VUEBOSQVL81OOD123DTRCRMMMH5?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SUpBNjY3RDFLQlgzVlVFQk9TUVZMODFPT0QxMjNEVFJDUk1NTUc1.jpeg&instId=&type=download",
                  "size": 244280,
                  "url": "/o/IJA667D1KBX3VUEBOSQVL81OOD123DTRCRMMMH5?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SUpBNjY3RDFLQlgzVlVFQk9TUVZMODFPT0QxMjNEVFJDUk1NTUc1.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_SUpBNjY3RDFLQlgzVlVFQk9TUVZMODFPT0QxMjNEVFJDUk1NTUc1.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "B1D5C25C-50E4-4509-8061-8CBC7531994B.jpeg",
                  "previewUrl": "/o/79666HC1F6V31RKLHTNB09VR0HYL2KVODRMMMM9?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Nzk2NjZIQzFGNlYzMVJLTEhUTkIwOVZSMEhZTDJLVk9EUk1NTUw5.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/79666HC1F6V31RKLHTNB09VR0HYL2KVODRMMMM9?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Nzk2NjZIQzFGNlYzMVJLTEhUTkIwOVZSMEhZTDJLVk9EUk1NTUw5.jpeg&instId=&type=download",
                  "size": 287202,
                  "url": "/o/79666HC1F6V31RKLHTNB09VR0HYL2KVODRMMMM9?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Nzk2NjZIQzFGNlYzMVJLTEhUTkIwOVZSMEhZTDJLVk9EUk1NTUw5.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_Nzk2NjZIQzFGNlYzMVJLTEhUTkIwOVZSMEhZTDJLVk9EUk1NTUw5.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "台胞证",
              "text": "台胞证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg3",
                "text": "台胞证",
                "__sid__": "serial_lxjzgsg2",
                "value": "台胞证",
                "sid": "serial_lxjzgsg2"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "07228577"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "朱会民"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "13091362826"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "12D22514-8E0F-4986-B7F1-0421C54697EE.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260318/169a1b7ef403110a963b3310c16af65d.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260318/169a1b7ef403110a963b3310c16af65d.jpeg",
                  "size": 216649,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260318/169a1b7ef403110a963b3310c16af65d.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "E9CA5C33-4699-4D29-95F5-5BE88A2D4977.jpeg",
                  "previewUrl": "/o/COA66HD1LI24ODPKHP53G5CKHYUM325DFCVMM35?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Q09BNjZIRDFMSTI0T0RQS0hQNTNHNUNLSFlVTTMyNURGQ1ZNTTI1.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/COA66HD1LI24ODPKHP53G5CKHYUM325DFCVMM35?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Q09BNjZIRDFMSTI0T0RQS0hQNTNHNUNLSFlVTTMyNURGQ1ZNTTI1.jpeg&instId=&type=download",
                  "size": 285887,
                  "url": "/o/COA66HD1LI24ODPKHP53G5CKHYUM325DFCVMM35?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Q09BNjZIRDFMSTI0T0RQS0hQNTNHNUNLSFlVTTMyNURGQ1ZNTTI1.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_Q09BNjZIRDFMSTI0T0RQS0hQNTNHNUNLSFlVTTMyNURGQ1ZNTTI1.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "9B798FED-CF85-45BD-8726-06C4EADEE9E8.jpeg",
                  "previewUrl": "/o/BMG66GA166245SIIIV45C9P4HHIM3RWIFCVMMC8?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Qk1HNjZHQTE2NjI0NVNJSUlWNDVDOVA0SEhJTTNRV0lGQ1ZNTUI4.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/BMG66GA166245SIIIV45C9P4HHIM3RWIFCVMMC8?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Qk1HNjZHQTE2NjI0NVNJSUlWNDVDOVA0SEhJTTNRV0lGQ1ZNTUI4.jpeg&instId=&type=download",
                  "size": 123068,
                  "url": "/o/BMG66GA166245SIIIV45C9P4HHIM3RWIFCVMMC8?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Qk1HNjZHQTE2NjI0NVNJSUlWNDVDOVA0SEhJTTNRV0lGQ1ZNTUI4.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_Qk1HNjZHQTE2NjI0NVNJSUlWNDVDOVA0SEhJTTNRV0lGQ1ZNTUI4.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "护照",
              "text": "护照"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg2",
                "text": "护照",
                "__sid__": "serial_lxjzgsg1",
                "value": "护照",
                "sid": "serial_lxjzgsg1"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "532469874"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "Denis Gerassimenko"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "15032325162"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "656F5657-740C-46C5-A271-7A4BF7CFB7DC.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260130/e5ac6ede4eb4d287f601273352202b12.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260130/e5ac6ede4eb4d287f601273352202b12.jpeg",
                  "size": 135810,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260130/e5ac6ede4eb4d287f601273352202b12.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "E2124D96-1AF7-4DD5-BB86-FF7B2DCBDFBA.jpeg",
                  "previewUrl": "/o/KPE66P71IOS2ZXG9GP9QEDWTD9EU2BBZRP0LMV?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_S1BFNjZQNzFJT1MyWlhHOUdQOVFFRFdURDlFVTJCQlpSUDBMTVU$.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/KPE66P71IOS2ZXG9GP9QEDWTD9EU2BBZRP0LMV?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_S1BFNjZQNzFJT1MyWlhHOUdQOVFFRFdURDlFVTJCQlpSUDBMTVU$.jpeg&instId=&type=download",
                  "size": 215416,
                  "url": "/o/KPE66P71IOS2ZXG9GP9QEDWTD9EU2BBZRP0LMV?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_S1BFNjZQNzFJT1MyWlhHOUdQOVFFRFdURDlFVTJCQlpSUDBMTVU$.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_S1BFNjZQNzFJT1MyWlhHOUdQOVFFRFdURDlFVTJCQlpSUDBMTVU$.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "C7D805BC-94F1-4600-B139-67BB74C7C141.jpeg",
                  "previewUrl": "/o/NZE66ID1WVR2XQBSHXO9ZCM3KCEJ20A7SP0LMZ7?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_TlpFNjZJRDFXVlIyWFFCU0hYTzlaQ00zS0NFSjJaOTdTUDBMTVk3.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/NZE66ID1WVR2XQBSHXO9ZCM3KCEJ20A7SP0LMZ7?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_TlpFNjZJRDFXVlIyWFFCU0hYTzlaQ00zS0NFSjJaOTdTUDBMTVk3.jpeg&instId=&type=download",
                  "size": 288257,
                  "url": "/o/NZE66ID1WVR2XQBSHXO9ZCM3KCEJ20A7SP0LMZ7?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_TlpFNjZJRDFXVlIyWFFCU0hYTzlaQ00zS0NFSjJaOTdTUDBMTVk3.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_TlpFNjZJRDFXVlIyWFFCU0hYTzlaQ00zS0NFSjJaOTdTUDBMTVk3.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "422326199504286411"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "窦桂阳"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "17707153710"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "IMG_20260322_234120.png",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260322/ffe9d2fcefe5a1804c8121b0190d7862.png",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260322/ffe9d2fcefe5a1804c8121b0190d7862.png",
                  "size": 132385,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260322/ffe9d2fcefe5a1804c8121b0190d7862.png"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "mmexport1774193578988.jpg",
                  "previewUrl": "/o/E2E66S91LI24L1K2H2XD54ZLK87L2F7DOX1NM8C?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_RTJFNjZTOTFMSTI0TDFLMkgyWEQ1NFpMSzg3TDJFN0RPWDFOTTdD.jpg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/E2E66S91LI24L1K2H2XD54ZLK87L2F7DOX1NM8C?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_RTJFNjZTOTFMSTI0TDFLMkgyWEQ1NFpMSzg3TDJFN0RPWDFOTTdD.jpg&instId=&type=download",
                  "size": 467704,
                  "url": "/o/E2E66S91LI24L1K2H2XD54ZLK87L2F7DOX1NM8C?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_RTJFNjZTOTFMSTI0TDFLMkgyWEQ1NFpMSzg3TDJFN0RPWDFOTTdD.jpg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_RTJFNjZTOTFMSTI0TDFLMkgyWEQ1NFpMSzg3TDJFN0RPWDFOTTdD.jpg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "在职证明 - 蔻.pdf",
                  "previewUrl": "/dingtalk/mobile/APP_GRVPTEOQ6D4B7FLZFYNJ/inst/preview?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_TTBCNjZPQzFWUDE0TjNEQk9MNlMxNzdaT1FUMTJTMU9PWDFOTUtO.pdf&fileSize=41267&downloadUrl=APP_GRVPTEOQ6D4B7FLZFYNJ_TTBCNjZPQzFWUDE0TjNEQk9MNlMxNzdaT1FUMTJTMU9PWDFOTUtO.pdf",
                  "downloadUrl": "/o/M0B66OC1VP14N3DBOL6S177ZOQT12S1OOX1NMLN?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_TTBCNjZPQzFWUDE0TjNEQk9MNlMxNzdaT1FUMTJTMU9PWDFOTUtO.pdf&instId=&type=download",
                  "size": 41267,
                  "url": "/o/M0B66OC1VP14N3DBOL6S177ZOQT12S1OOX1NMLN?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_TTBCNjZPQzFWUDE0TjNEQk9MNlMxNzdaT1FUMTJTMU9PWDFOTUtO.pdf&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_TTBCNjZPQzFWUDE0TjNEQk9MNlMxNzdaT1FUMTJTMU9PWDFOTUtO.pdf"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "130323200312075615"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "周家豪"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "15690062310"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "mmexport1776242480275.jpg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260415/6320dfe39c2ff8d4bee9d561f5d24987.jpg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260415/6320dfe39c2ff8d4bee9d561f5d24987.jpg",
                  "size": 146975,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260415/6320dfe39c2ff8d4bee9d561f5d24987.jpg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "IMG20260415093558.jpg",
                  "previewUrl": "/o/RJH66471WRW4VJMUML0CACLXDJPZ21665TZNM72?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_UkpINjY0NzFXUlc0VkpNVU1MMENBQ0xYREpQWjIxNjY1VFpOTTYy.jpg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/RJH66471WRW4VJMUML0CACLXDJPZ21665TZNM72?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_UkpINjY0NzFXUlc0VkpNVU1MMENBQ0xYREpQWjIxNjY1VFpOTTYy.jpg&instId=&type=download",
                  "size": 4193377,
                  "url": "/o/RJH66471WRW4VJMUML0CACLXDJPZ21665TZNM72?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_UkpINjY0NzFXUlc0VkpNVU1MMENBQ0xYREpQWjIxNjY1VFpOTTYy.jpg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_UkpINjY0NzFXUlc0VkpNVU1MMENBQ0xYREpQWjIxNjY1VFpOTTYy.jpg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "在职证明 - 周.pdf",
                  "previewUrl": "/dingtalk/mobile/APP_GRVPTEOQ6D4B7FLZFYNJ/inst/preview?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_WTZENjYwNzFKMVg0TzFVNUpZNzJZNEtZV0FZRDI2WkI1VFpOTTM%24.pdf&fileSize=40622&downloadUrl=APP_GRVPTEOQ6D4B7FLZFYNJ_WTZENjYwNzFKMVg0TzFVNUpZNzJZNEtZV0FZRDI2WkI1VFpOTTM$.pdf",
                  "downloadUrl": "/o/Y6D66071J1X4O1U5JY72Y4KYWAYD26ZB5TZNM4?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_WTZENjYwNzFKMVg0TzFVNUpZNzJZNEtZV0FZRDI2WkI1VFpOTTM$.pdf&instId=&type=download",
                  "size": 40622,
                  "url": "/o/Y6D66071J1X4O1U5JY72Y4KYWAYD26ZB5TZNM4?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_WTZENjYwNzFKMVg0TzFVNUpZNzJZNEtZV0FZRDI2WkI1VFpOTTM$.pdf&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_WTZENjYwNzFKMVg0TzFVNUpZNzJZNEtZV0FZRDI2WkI1VFpOTTM$.pdf"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "台胞证",
              "text": "台胞证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg3",
                "text": "台胞证",
                "__sid__": "serial_lxjzgsg2",
                "value": "台胞证",
                "sid": "serial_lxjzgsg2"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "11689291"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "张建成"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "18233517250"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "5D9220F3-0E4C-4041-BBDD-907268147003.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260508/36c2140869fb13320aebfab630387ff1.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260508/36c2140869fb13320aebfab630387ff1.jpeg",
                  "size": 1053709,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260508/36c2140869fb13320aebfab630387ff1.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "AF7B35BB-C0BF-42DE-9FFD-844332509ADC.jpeg",
                  "previewUrl": "/o/LDF66681IAB5JUA0OBSNG4LHKR792WNN0HWOMJA?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_TERGNjY2ODFJQUI1SlVBME9CU05HNExIS1I3OTJXTk4wSFdPTUlB.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/LDF66681IAB5JUA0OBSNG4LHKR792WNN0HWOMJA?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_TERGNjY2ODFJQUI1SlVBME9CU05HNExIS1I3OTJXTk4wSFdPTUlB.jpeg&instId=&type=download",
                  "size": 675682,
                  "url": "/o/LDF66681IAB5JUA0OBSNG4LHKR792WNN0HWOMJA?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_TERGNjY2ODFJQUI1SlVBME9CU05HNExIS1I3OTJXTk4wSFdPTUlB.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_TERGNjY2ODFJQUI1SlVBME9CU05HNExIS1I3OTJXTk4wSFdPTUlB.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "C37B3789-1424-4A9D-B081-3DB6705990FD.jpeg",
                  "previewUrl": "/o/79666HC1SHA5MZ5VKTVKGD5MDH7T3WJR0HWOMPO?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Nzk2NjZIQzFTSEE1TVo1VktUVktHRDVNREg3VDNXSlIwSFdPTU9P.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/79666HC1SHA5MZ5VKTVKGD5MDH7T3WJR0HWOMPO?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Nzk2NjZIQzFTSEE1TVo1VktUVktHRDVNREg3VDNXSlIwSFdPTU9P.jpeg&instId=&type=download",
                  "size": 134939,
                  "url": "/o/79666HC1SHA5MZ5VKTVKGD5MDH7T3WJR0HWOMPO?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Nzk2NjZIQzFTSEE1TVo1VktUVktHRDVNREg3VDNXSlIwSFdPTU9P.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_Nzk2NjZIQzFTSEE1TVo1VktUVktHRDVNREg3VDNXSlIwSFdPTU9P.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "130634199912200010"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "张鑫达"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "18233426615"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "3B3F4144-7964-41A7-85AD-8D26EE6AFE5D.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260623/33fcc14eabbd06317c310ce165740a16.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260623/33fcc14eabbd06317c310ce165740a16.jpeg",
                  "size": 351079,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260623/33fcc14eabbd06317c310ce165740a16.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "B38AEC0E-D65D-4CF1-8070-AE3A2D3E05CF.jpeg",
                  "previewUrl": "/o/J3H66AC1EAO6YYE5PI279ACOQUKG2KMD5BQQM1L?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SjNINjZBQzFFQU82WVlFNVBJMjc5QUNPUVVLRzJLTUQ1QlFRTTBM.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/J3H66AC1EAO6YYE5PI279ACOQUKG2KMD5BQQM1L?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SjNINjZBQzFFQU82WVlFNVBJMjc5QUNPUVVLRzJLTUQ1QlFRTTBM.jpeg&instId=&type=download",
                  "size": 584628,
                  "url": "/o/J3H66AC1EAO6YYE5PI279ACOQUKG2KMD5BQQM1L?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SjNINjZBQzFFQU82WVlFNVBJMjc5QUNPUVVLRzJLTUQ1QlFRTTBM.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_SjNINjZBQzFFQU82WVlFNVBJMjc5QUNPUVVLRzJLTUQ1QlFRTTBM.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "52DE59C5-23A9-453E-8CAA-7725D08437CD.jpeg",
                  "previewUrl": "/o/VX866PA1K4P633HZGLBG379CTHRK3MA06BQQMZC?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Vlg4NjZQQTFLNFA2MzNIWkdMQkczNzlDVEhSSzNNQTA2QlFRTVlD.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/VX866PA1K4P633HZGLBG379CTHRK3MA06BQQMZC?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Vlg4NjZQQTFLNFA2MzNIWkdMQkczNzlDVEhSSzNNQTA2QlFRTVlD.jpeg&instId=&type=download",
                  "size": 293940,
                  "url": "/o/VX866PA1K4P633HZGLBG379CTHRK3MA06BQQMZC?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Vlg4NjZQQTFLNFA2MzNIWkdMQkczNzlDVEhSSzNNQTA2QlFRTVlD.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_Vlg4NjZQQTFLNFA2MzNIWkdMQkczNzlDVEhSSzNNQTA2QlFRTVlD.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "130321199611099037"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "董建岐"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "15003341109"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "A663374D-66BA-4913-A939-20348E69B621.jpeg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260623/ed2efa7e0a94b52e2288197677b3e4bd.jpeg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260623/ed2efa7e0a94b52e2288197677b3e4bd.jpeg",
                  "size": 151905,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260623/ed2efa7e0a94b52e2288197677b3e4bd.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "55B955B6-BA92-4E65-96E3-237E1DE54318.jpeg",
                  "previewUrl": "/o/O86665C1KAO6KWF2HVHIRB1WD7WN2WMXABQQMUE?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Tzg2NjY1QzFLQU82S1dGMkhWSElSQjFXRDdXTjJWTVhBQlFRTVRF.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/O86665C1KAO6KWF2HVHIRB1WD7WN2WMXABQQMUE?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Tzg2NjY1QzFLQU82S1dGMkhWSElSQjFXRDdXTjJWTVhBQlFRTVRF.jpeg&instId=&type=download",
                  "size": 298871,
                  "url": "/o/O86665C1KAO6KWF2HVHIRB1WD7WN2WMXABQQMUE?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Tzg2NjY1QzFLQU82S1dGMkhWSElSQjFXRDdXTjJWTVhBQlFRTVRF.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_Tzg2NjY1QzFLQU82S1dGMkhWSElSQjFXRDdXTjJWTVhBQlFRTVRF.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "573098D3-92A5-4D9F-AC08-F9702273E5BC.jpeg",
                  "previewUrl": "/o/XCD66DB1M9O6LDWSLE50C70HXGJV2PG1BBQQMWF?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_WENENjZEQjFNOU82TERXU0xFNTBDNzBIWEdKVjJQRzFCQlFRTVZG.jpeg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/XCD66DB1M9O6LDWSLE50C70HXGJV2PG1BBQQMWF?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_WENENjZEQjFNOU82TERXU0xFNTBDNzBIWEdKVjJQRzFCQlFRTVZG.jpeg&instId=&type=download",
                  "size": 293940,
                  "url": "/o/XCD66DB1M9O6LDWSLE50C70HXGJV2PG1BBQQMWF?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_WENENjZEQjFNOU82TERXU0xFNTBDNzBIWEdKVjJQRzFCQlFRTVZG.jpeg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_WENENjZEQjFNOU82TERXU0xFNTBDNzBIWEdKVjJQRzFCQlFRTVZG.jpeg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "440181199808173016"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "梁梓杰"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "13711103406"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "mmexport1782713069531.jpg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260629/e45285ab1b484e5d0b6c532a606ab198.jpg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260629/e45285ab1b484e5d0b6c532a606ab198.jpg",
                  "size": 36355,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260629/e45285ab1b484e5d0b6c532a606ab198.jpg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "mmexport1782713067055.jpg",
                  "previewUrl": "/o/BQH66ZB1G9X6OZHZL0ZJCDBSGWXT2JISPTYQML7?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_QlFINjZaQjFHOVg2T1pIWkwwWkpDREJTR1dYVDJKSVNQVFlRTUs3.jpg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/BQH66ZB1G9X6OZHZL0ZJCDBSGWXT2JISPTYQML7?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_QlFINjZaQjFHOVg2T1pIWkwwWkpDREJTR1dYVDJKSVNQVFlRTUs3.jpg&instId=&type=download",
                  "size": 129824,
                  "url": "/o/BQH66ZB1G9X6OZHZL0ZJCDBSGWXT2JISPTYQML7?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_QlFINjZaQjFHOVg2T1pIWkwwWkpDREJTR1dYVDJKSVNQVFlRTUs3.jpg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_QlFINjZaQjFHOVg2T1pIWkwwWkpDREJTR1dYVDJKSVNQVFlRTUs3.jpg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "4_在职证明.pdf",
                  "previewUrl": "/dingtalk/mobile/APP_GRVPTEOQ6D4B7FLZFYNJ/inst/preview?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_TjRHNjYyQTE2MVg2SUZKRE9WOTJIOFowOFJBVTNJWE1RVFlRTUk2.pdf&fileSize=195470&downloadUrl=APP_GRVPTEOQ6D4B7FLZFYNJ_TjRHNjYyQTE2MVg2SUZKRE9WOTJIOFowOFJBVTNJWE1RVFlRTUk2.pdf",
                  "downloadUrl": "/o/N4G662A161X6IFJDOV92H8Z08RAU3JXMQTYQMJ6?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_TjRHNjYyQTE2MVg2SUZKRE9WOTJIOFowOFJBVTNJWE1RVFlRTUk2.pdf&instId=&type=download",
                  "size": 195470,
                  "url": "/o/N4G662A161X6IFJDOV92H8Z08RAU3JXMQTYQMJ6?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_TjRHNjYyQTE2MVg2SUZKRE9WOTJIOFowOFJBVTNJWE1RVFlRTUk2.pdf&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_TjRHNjYyQTE2MVg2SUZKRE9WOTJIOFowOFJBVTNJWE1RVFlRTUk2.pdf"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "130323200409175612"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "杜卫华"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "19713186036"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "mmexport1783129006991.jpg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260704/9a61868c849d9592e9999f34e5844c2e.jpg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260704/9a61868c849d9592e9999f34e5844c2e.jpg",
                  "size": 116381,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260704/9a61868c849d9592e9999f34e5844c2e.jpg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "mmexport1783129005598.jpg",
                  "previewUrl": "/o/X3G66B811D578FNLPTN097Z1K9ID3GDZ6P5RMA1?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_WDNHNjZCODExRDU3OEZOTFBUTjA5N1oxSzlJRDNHRFo2UDVSTTkx.jpg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/X3G66B811D578FNLPTN097Z1K9ID3GDZ6P5RMA1?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_WDNHNjZCODExRDU3OEZOTFBUTjA5N1oxSzlJRDNHRFo2UDVSTTkx.jpg&instId=&type=download",
                  "size": 179543,
                  "url": "/o/X3G66B811D578FNLPTN097Z1K9ID3GDZ6P5RMA1?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_WDNHNjZCODExRDU3OEZOTFBUTjA5N1oxSzlJRDNHRFo2UDVSTTkx.jpg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_WDNHNjZCODExRDU3OEZOTFBUTjA5N1oxSzlJRDNHRFo2UDVSTTkx.jpg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "5_在职证明.pdf",
                  "previewUrl": "/dingtalk/mobile/APP_GRVPTEOQ6D4B7FLZFYNJ/inst/preview?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Nlo5NjZCQTFXQzU3MjA2NUpGTzJNQUZTNTFSNzM3MU83UDVSTTEx.pdf&fileSize=226094&downloadUrl=APP_GRVPTEOQ6D4B7FLZFYNJ_Nlo5NjZCQTFXQzU3MjA2NUpGTzJNQUZTNTFSNzM3MU83UDVSTTEx.pdf",
                  "downloadUrl": "/o/6Z966BA1WC572065JFO2MAFS51R7381O7P5RM21?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Nlo5NjZCQTFXQzU3MjA2NUpGTzJNQUZTNTFSNzM3MU83UDVSTTEx.pdf&instId=&type=download",
                  "size": 226094,
                  "url": "/o/6Z966BA1WC572065JFO2MAFS51R7381O7P5RM21?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Nlo5NjZCQTFXQzU3MjA2NUpGTzJNQUZTNTFSNzM3MU83UDVSTTEx.pdf&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_Nlo5NjZCQTFXQzU3MjA2NUpGTzJNQUZTNTFSNzM3MU83UDVSTTEx.pdf"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0",
                "status": "active"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "211402199103291812"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "王石磊"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "17625337264"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "mmexport1788874453208.jpg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260908/ef96b3eb546bf6d4ea6737e4c77125b7.jpg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260908/ef96b3eb546bf6d4ea6737e4c77125b7.jpg",
                  "size": 84735,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20260908/ef96b3eb546bf6d4ea6737e4c77125b7.jpg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "证件照片",
            "fieldData": {
              "value": [
                {
                  "name": "mmexport1788874454539.jpg",
                  "previewUrl": "/o/O86665C1MB190GXTLQ57G6395P6T27AXSPSTMG6?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Tzg2NjY1QzFNQjE5MEdYVExRNTdHNjM5NVA2VDI3QVhTUFNUTUY2.jpg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/O86665C1MB190GXTLQ57G6395P6T27AXSPSTMG6?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Tzg2NjY1QzFNQjE5MEdYVExRNTdHNjM5NVA2VDI3QVhTUFNUTUY2.jpg&instId=&type=download",
                  "size": 283081,
                  "url": "/o/O86665C1MB190GXTLQ57G6395P6T27AXSPSTMG6?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_Tzg2NjY1QzFNQjE5MEdYVExRNTdHNjM5NVA2VDI3QVhTUFNUTUY2.jpg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_Tzg2NjY1QzFNQjE5MEdYVExRNTdHNjM5NVA2VDI3QVhTUFNUTUY2.jpg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "mmexport1788874457021.jpg",
                  "previewUrl": "/o/JQH66DD1CR198UXWGK9HA9JK1NWV3KS3TPSTMA?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SlFINjZERDFDUjE5OFVYV0dLOUhBOUpLMU5XVjNLUzNUUFNUTTk$.jpg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/JQH66DD1CR198UXWGK9HA9JK1NWV3KS3TPSTMA?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SlFINjZERDFDUjE5OFVYV0dLOUhBOUpLMU5XVjNLUzNUUFNUTTk$.jpg&instId=&type=download",
                  "size": 22846,
                  "url": "/o/JQH66DD1CR198UXWGK9HA9JK1NWV3KS3TPSTMA?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_SlFINjZERDFDUjE5OFVYV0dLOUhBOUpLMU5XVjNLUzNUUFNUTTk$.jpg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_SlFINjZERDFDUjE5OFVYV0dLOUhBOUpLMU5XVjNLUzNUUFNUTTk$.jpg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0",
                "status": "active"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "130529200108254914"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "贾宇浩"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "13463948093"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "mmexport1790906180230.jpg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20261002/fe410bc5e9af391a057d9853e7a125c9.jpg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20261002/fe410bc5e9af391a057d9853e7a125c9.jpg",
                  "size": 115380,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20261002/fe410bc5e9af391a057d9853e7a125c9.jpg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "证件照片",
            "fieldData": {
              "value": [
                {
                  "name": "mmexport1790906175940.jpg",
                  "previewUrl": "/o/A9D66CC1SKO9TUIOPAGL3C4YJVQP2KAIGBQUMD1?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_QTlENjZDQzFTS085VFVJT1BBR0wzQzRZSlZRUDJKQUlHQlFVTUMx.jpg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/A9D66CC1SKO9TUIOPAGL3C4YJVQP2KAIGBQUMD1?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_QTlENjZDQzFTS085VFVJT1BBR0wzQzRZSlZRUDJKQUlHQlFVTUMx.jpg&instId=&type=download",
                  "size": 313893,
                  "url": "/o/A9D66CC1SKO9TUIOPAGL3C4YJVQP2KAIGBQUMD1?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_QTlENjZDQzFTS085VFVJT1BBR0wzQzRZSlZRUDJKQUlHQlFVTUMx.jpg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_QTlENjZDQzFTS085VFVJT1BBR0wzQzRZSlZRUDJKQUlHQlFVTUMx.jpg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "在职证明999.pdf",
                  "previewUrl": "/dingtalk/mobile/APP_GRVPTEOQ6D4B7FLZFYNJ/inst/preview?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_S1g5NjZPNzEzUE45NDREMUtURjRXQ0cwTVpISTI5RlBIQlFVTVBD.pdf&fileSize=56571&downloadUrl=APP_GRVPTEOQ6D4B7FLZFYNJ_S1g5NjZPNzEzUE45NDREMUtURjRXQ0cwTVpISTI5RlBIQlFVTVBD.pdf",
                  "downloadUrl": "/o/KX966O713PN944D1KTF4WCG0MZHI29FPHBQUMQC?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_S1g5NjZPNzEzUE45NDREMUtURjRXQ0cwTVpISTI5RlBIQlFVTVBD.pdf&instId=&type=download",
                  "size": 56571,
                  "url": "/o/KX966O713PN944D1KTF4WCG0MZHI29FPHBQUMQC?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_S1g5NjZPNzEzUE45NDREMUtURjRXQ0cwTVpISTI5RlBIQlFVTVBD.pdf&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_S1g5NjZPNzEzUE45NDREMUtURjRXQ0cwTVpISTI5RlBIQlFVTVBD.pdf"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0",
                "status": "active"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "130534200305080715"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "郑子奇"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "1392150085"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "mmexport1793029277912.jpg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20261026/51e7d902d0f8371c70f40cff2eff7023.jpg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20261026/51e7d902d0f8371c70f40cff2eff7023.jpg",
                  "size": 21483,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20261026/51e7d902d0f8371c70f40cff2eff7023.jpg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "证件照片",
            "fieldData": {
              "value": [
                {
                  "name": "mmexport1793029280248.jpg",
                  "previewUrl": "/o/WJC66KD1V5EAYMJZOZ1ZMBE9VZ8J34NWDFPVM21?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_V0pDNjZLRDFWNUVBWU1KWk9aMVpNQkU5Vlo4SjM0TldERlBWTTEx.jpg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/WJC66KD1V5EAYMJZOZ1ZMBE9VZ8J34NWDFPVM21?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_V0pDNjZLRDFWNUVBWU1KWk9aMVpNQkU5Vlo4SjM0TldERlBWTTEx.jpg&instId=&type=download",
                  "size": 388414,
                  "url": "/o/WJC66KD1V5EAYMJZOZ1ZMBE9VZ8J34NWDFPVM21?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_V0pDNjZLRDFWNUVBWU1KWk9aMVpNQkU5Vlo4SjM0TldERlBWTTEx.jpg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_V0pDNjZLRDFWNUVBWU1KWk9aMVpNQkU5Vlo4SjM0TldERlBWTTEx.jpg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "在职证明-郑子奇（1）.pdf",
                  "previewUrl": "/dingtalk/mobile/APP_GRVPTEOQ6D4B7FLZFYNJ/inst/preview?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_OFVGNjZHRDFVNkVBWTUwN09aVzBCQ1lCNUVCRjM5WU1FRlBWTVMx.pdf&fileSize=35124&downloadUrl=APP_GRVPTEOQ6D4B7FLZFYNJ_OFVGNjZHRDFVNkVBWTUwN09aVzBCQ1lCNUVCRjM5WU1FRlBWTVMx.pdf",
                  "downloadUrl": "/o/8UF66GD1U6EAY507OZW0BCYB5EBF39YMEFPVMT1?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_OFVGNjZHRDFVNkVBWTUwN09aVzBCQ1lCNUVCRjM5WU1FRlBWTVMx.pdf&instId=&type=download",
                  "size": 35124,
                  "url": "/o/8UF66GD1U6EAY507OZW0BCYB5EBF39YMEFPVMT1?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_OFVGNjZHRDFVNkVBWTUwN09aVzBCQ1lCNUVCRjM5WU1FRlBWTVMx.pdf&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_OFVGNjZHRDFVNkVBWTUwN09aVzBCQ1lCNUVCRjM5WU1FRlBWTVMx.pdf"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ],
        [
          {
            "componentName": "SelectField",
            "fieldId": "selectField_lxv44orx",
            "label": "有效身份证件",
            "fieldData": {
              "value": "身份证",
              "text": "身份证"
            },
            "options": [
              {
                "defaultChecked": false,
                "syncLabelValue": true,
                "__sid": "item_lxjzgsg1",
                "text": "身份证",
                "__sid__": "serial_lxjzgsg0",
                "value": "身份证",
                "sid": "serial_lxjzgsg0"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44ory",
            "label": "证件号码",
            "fieldData": {
              "value": "230230200301012135"
            }
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orw",
            "label": "姓名",
            "fieldData": {
              "value": "孙德凯"
            }
          },
          {
            "componentName": "SelectField",
            "fieldId": "selectField_mbyjhot6",
            "label": "区号",
            "fieldData": {
              "value": "86",
              "text": "+86"
            },
            "options": [
              {
                "defaultChecked": true,
                "syncLabelValue": false,
                "__sid": "item_megqe4lm",
                "text": "+86",
                "__sid__": "serial_megqe4ll",
                "value": "86",
                "sid": "serial_mbyjf8gm"
              }
            ]
          },
          {
            "componentName": "TextField",
            "fieldId": "textField_lxv44orz",
            "label": "联系方式",
            "fieldData": {
              "value": "17614625112"
            }
          },
          {
            "componentName": "ImageField",
            "fieldId": "imageField_ly9i5k5q",
            "label": "免冠照片",
            "fieldData": {
              "value": [
                {
                  "name": "IMG20250729211344.jpg",
                  "previewUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20250801/aa450e5d5330972eabce5ecbf019b577.jpg",
                  "downloadUrl": "https://dingtalk.avaryholding.com:8443/dingplus/image/20250801/aa450e5d5330972eabce5ecbf019b577.jpg",
                  "size": 211900,
                  "url": "https://dingtalk.avaryholding.com:8443/dingplus/image/20250801/aa450e5d5330972eabce5ecbf019b577.jpg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osj",
            "label": "身份证照片",
            "fieldData": {
              "value": [
                {
                  "name": "mmexport1754011976476.jpg",
                  "previewUrl": "/o/MLF662B1O8JX9WDEEK8VLAGNM11H3JP5G5SDM1F?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_TUxGNjYyQjFPOEpYOVdERUVLOFZMQUdOTTExSDNKUDVHNVNETTBG.jpg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/MLF662B1O8JX9WDEEK8VLAGNM11H3JP5G5SDM1F?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_TUxGNjYyQjFPOEpYOVdERUVLOFZMQUdOTTExSDNKUDVHNVNETTBG.jpg&instId=&type=download",
                  "size": 396211,
                  "url": "/o/MLF662B1O8JX9WDEEK8VLAGNM11H3JP5G5SDM1F?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_TUxGNjYyQjFPOEpYOVdERUVLOFZMQUdOTTExSDNKUDVHNVNETTBG.jpg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_TUxGNjYyQjFPOEpYOVdERUVLOFZMQUdOTTExSDNKUDVHNVNETTBG.jpg"
                },
                {
                  "name": "mmexport1754011977805.jpg",
                  "previewUrl": "/o/EWE66Z916BJXCIPX9N5DOACQ111K3IS8G5SDM48?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_RVdFNjZaOTE2QkpYQ0lQWDlONURPQUNRMTExSzNIUzhHNVNETTM4.jpg&instId=&type=open&process=image/resize,m_fill,w_200,h_200,limit_0/quality,q_80",
                  "downloadUrl": "/o/EWE66Z916BJXCIPX9N5DOACQ111K3IS8G5SDM48?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_RVdFNjZaOTE2QkpYQ0lQWDlONURPQUNRMTExSzNIUzhHNVNETTM4.jpg&instId=&type=download",
                  "size": 502357,
                  "url": "/o/EWE66Z916BJXCIPX9N5DOACQ111K3IS8G5SDM48?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_RVdFNjZaOTE2QkpYQ0lQWDlONURPQUNRMTExSzNIUzhHNVNETTM4.jpg&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_RVdFNjZaOTE2QkpYQ0lQWDlONURPQUNRMTExSzNIUzhHNVNETTM4.jpg"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osk",
            "label": "社保/在职证明",
            "fieldData": {
              "value": [
                {
                  "name": "在职证明+-+孙德凯.pdf",
                  "previewUrl": "/dingtalk/mobile/APP_GRVPTEOQ6D4B7FLZFYNJ/inst/preview?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_QjlDNjYwQzFNQkxYRDBOUzczVk1EN0pCTTJDUDM2Q0xINVNETUI0.pdf&fileSize=40638&downloadUrl=APP_GRVPTEOQ6D4B7FLZFYNJ_QjlDNjYwQzFNQkxYRDBOUzczVk1EN0pCTTJDUDM2Q0xINVNETUI0.pdf",
                  "downloadUrl": "/o/B9C660C1MBLXD0NS73VMD7JBM2CP37CLH5SDMC4?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_QjlDNjYwQzFNQkxYRDBOUzczVk1EN0pCTTJDUDM2Q0xINVNETUI0.pdf&instId=&type=download",
                  "size": 40638,
                  "url": "/o/B9C660C1MBLXD0NS73VMD7JBM2CP37CLH5SDMC4?appType=APP_GRVPTEOQ6D4B7FLZFYNJ&fileName=APP_GRVPTEOQ6D4B7FLZFYNJ_QjlDNjYwQzFNQkxYRDBOUzczVk1EN0pCTTJDUDM2Q0xINVNETUI0.pdf&instId=&type=download",
                  "fileUuid": "APP_GRVPTEOQ6D4B7FLZFYNJ_QjlDNjYwQzFNQkxYRDBOUzczVk1EN0pCTTJDUDM2Q0xINVNETUI0.pdf"
                }
              ]
            }
          },
          {
            "componentName": "AttachmentField",
            "fieldId": "attachmentField_lxv44osn",
            "label": "其他附件",
            "fieldData": {
              "value": []
            }
          }
        ]
      ]
    },
    "listNum": 50
  },
  {
    "componentName": "TextField",
    "fieldId": "textField_lxn9o9f9",
    "label": "接待人工号",
    "fieldData": {
      "value": "L2400958"
    }
  },
  {
    "componentName": "TextField",
    "fieldId": "textField_lxn9o9f7",
    "label": "接待人员",
    "fieldData": {
      "value": "孔寻出"
    }
  },
  {
    "componentName": "TextField",
    "fieldId": "textField_lxn9o9fc",
    "label": "接待部门",
    "fieldData": {
      "value": "CSP研發部"
    }
  },
  {
    "componentName": "TextField",
    "fieldId": "textField_lxn9o9fe",
    "label": "接待人联系方式",
    "fieldData": {
      "value": "13313343902"
    }
  },
  {
    "componentName": "DateField",
    "fieldId": "dateField_lxn9o9fh",
    "label": "到访日期",
    "fieldData": {
      "value": 1773072000000
    },
    "format": "yyyy-MM-dd"
  },
  {
    "componentName": "TextField",
    "fieldId": "textField_mjdmoase",
    "label": "到访日期文本",
    "fieldData": {
      "value": "2026-03-10"
    }
  },
  {
    "componentName": "TextField",
    "fieldId": "textField_m4c5a419",
    "label": "涉外签核",
    "fieldData": {
      "value": "82290200"
    }
  },
  {
    "componentName": "TextField",
    "fieldId": "textField_m4c5a41a",
    "label": "门岗保安",
    "fieldData": {
      "value": "15232353238"
    }
  }
];

// 外层 URL 参数：顺序即拼包顺序，新增参数只能往后追加
const LIDING_URL_PARAMS = new URLSearchParams();
LIDING_URL_PARAMS.append('_csrf_token', "5581e41f-8c38-48d4-bea4-20d1f96af4db");
LIDING_URL_PARAMS.append('formUuid', "FORM-2768FF7B2C0D4A0AB692FD28DBA09FD57IHQ");
LIDING_URL_PARAMS.append('appType', "APP_GRVPTEOQ6D4B7FLZFYNJ");
LIDING_URL_PARAMS.append('value', JSON.stringify(LIDING_TEMPLATE_JSON));
LIDING_URL_PARAMS.append('_schemaVersion', "758");

module.exports = { LIDING_TEMPLATE_JSON, LIDING_URL_PARAMS };
