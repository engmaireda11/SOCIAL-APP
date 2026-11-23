import { ApplicationException } from "./application.exception.js"

export class BadRequestException extends ApplicationException{

    constructor(message:string="Bad Request",cause?:unknown){
        super(message,400,cause)
    }

} 
export class NotFoundException extends ApplicationException{

    constructor(message:string="Not Found",cause?:unknown){
        super(message,404,cause)
    }

} 
export class UnothorizeException extends ApplicationException{

    constructor(message:string="Unautherization",cause?:unknown){
        super(message,401,cause)
    }

} 
export class TwoManyRequstException extends ApplicationException{

    constructor(message:string="Two Many Requst",cause?:unknown){
        super(message,429,cause)
    }

} 
export class ForbiddenException extends ApplicationException{

    constructor(message:string="Forbidden",cause?:unknown){
        super(message,403,cause)
    }

} 
export class ConflictException extends ApplicationException{

    constructor(message:string="Conflict",cause?:unknown){
        super(message,409,cause)
    }

} 